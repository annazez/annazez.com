import { expect, home, lineOf, LINES, LOCALES, openMap, pick, SAMPLE, stop, test, watchPage } from './support.ts';

const POLICY = 'meta[http-equiv="content-security-policy"]';
const pages = [...LOCALES.map((locale) => home(locale)), '/404.html', '/cs/404.html'];

test.describe('content policy', () => {
  test.beforeEach(async ({ page }) => {
    // The browser reports each thing that the policy of a page stops. The report becomes an error on the console.
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        console.error(`Content policy: ${event.violatedDirective} stopped ${event.blockedURI}`);
      });
    });
  });

  for (const path of pages) {
    test(`${path} allows only the scripts and styles of the build`, async ({ page }) => {
      await page.goto(path);
      const policy = (await page.locator(POLICY).getAttribute('content')) ?? '';
      const directives = new Map(
        policy
          .split(';')
          .map((directive) => directive.trim().split(/\s+/))
          .map(([name = '', ...sources]) => [name, sources] as const),
      );

      expect(directives.get('default-src')).toEqual(["'none'"]);
      expect(directives.get('base-uri')).toEqual(["'none'"]);
      expect(directives.get('form-action')).toEqual(["'none'"]);
      expect(directives.get('require-trusted-types-for')).toEqual(["'script'"]);
      for (const name of ['img-src', 'font-src', 'connect-src']) expect(directives.get(name), name).toEqual(["'self'"]);
      // A script or a style comes from the site itself, or the build knows its hash.
      for (const name of ['script-src', 'style-src']) {
        const sources = directives.get(name) ?? [];
        expect(sources[0], name).toBe("'self'");
        for (const source of sources.slice(1)) expect(source, name).toMatch(/^'sha256-[\w+/]+=*'$/);
      }
      expect(directives.get('style-src')?.length).toBeGreaterThan(1);
    });
  }

  test('the page breaks no rule of its policy', async ({ page }) => {
    const { problems } = watchPage(page);
    await openMap(page, { motion: true });
    for (const line of LINES) await pick(page, line).check();
    for (const line of LINES) await pick(page, line).uncheck();
    await stop(page, SAMPLE.linked.id).locator('summary').click();
    await stop(page, SAMPLE.fixed.id).locator('summary').click();
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    expect(problems).toEqual([]);
  });

  test('the page sets no cookie and stores nothing in the browser', async ({ page, context }) => {
    await openMap(page);
    const line = lineOf(SAMPLE.linked);
    await pick(page, line).check();
    await stop(page, SAMPLE.linked.id).locator('summary').click();
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({
      local: 0,
      session: 0,
    });
  });

  test('the policy stops a script that the build did not make', async ({ page }) => {
    // A host can add a script to a page on its way to a visitor.
    await page.route('/', async (route) => {
      const answer = await route.fetch();
      const added = '<script>document.documentElement.dataset.foreign = "ran"</script>';
      await route.fulfill({ response: answer, body: (await answer.text()).replace('</body>', `${added}</body>`) });
    });
    await page.goto('/');
    const script = await page.evaluate(() => ({
      inPage: [...document.scripts].some(({ text }) => text.includes('dataset.foreign')),
      ran: document.documentElement.dataset.foreign === 'ran',
    }));
    expect(script).toEqual({ inPage: true, ran: false });
  });

  test('the policy takes no HTML and no script from a string', async ({ page }) => {
    await page.goto('/');
    const refused = await page.evaluate(() => {
      const refuses = (sink: () => void): boolean => {
        try {
          sink();
        } catch {
          return true;
        }
        return false;
      };
      const script = document.createElement('script');
      return {
        html: refuses(() => {
          document.createElement('div').innerHTML = '<b>text</b>';
        }),
        textOfScript: refuses(() => {
          script.textContent = 'document.documentElement.dataset.foreign = "ran"';
        }),
        addressOfScript: refuses(() => {
          script.src = '/foreign.js';
        }),
      };
    });
    expect(refused).toEqual({ html: true, textOfScript: true, addressOfScript: true });
  });

  test('the policy stops a style that the build did not make', async ({ page }) => {
    await page.goto('/');
    const applied = await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = 'html { outline: 7px solid red }';
      document.head.append(style);
      return getComputedStyle(document.documentElement).outlineWidth === '7px';
    });
    expect(applied).toBe(false);
  });

  test('no page has a style attribute: the policy stops each of them', async ({ request }) => {
    for (const path of pages) {
      const html = await (await request.get(path)).text();
      expect(html, path).not.toMatch(/\sstyle="/);
    }
  });
});
