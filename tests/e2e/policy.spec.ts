import { expect, test } from '@playwright/test';

const POLICY = 'meta[http-equiv="content-security-policy"]';

test.describe('the content policy of the page', () => {
  test('it permits only the scripts and the styles of the build', async ({ page }) => {
    await page.goto('/');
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
  });

  test('it stops a script that the build did not make', async ({ page }) => {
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

  test('it stops a style that the build did not make', async ({ page }) => {
    await page.goto('/');
    const applied = await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = 'html { outline: 7px solid red }';
      document.head.append(style);
      return getComputedStyle(document.documentElement).outlineWidth === '7px';
    });
    expect(applied).toBe(false);
  });

  test('it takes no HTML from a string', async ({ page }) => {
    await page.goto('/');
    const refused = await page.evaluate(() => {
      try {
        document.createElement('div').innerHTML = '<b>text</b>';
      } catch {
        return true;
      }
      return false;
    });
    expect(refused).toBe(true);
  });
});
