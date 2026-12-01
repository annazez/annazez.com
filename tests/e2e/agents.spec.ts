import { type Page } from '@playwright/test';

import { SITE } from '../../src/data/site.ts';
import {
  ACTIVE,
  ALL,
  content,
  expect,
  home,
  LINES,
  LOCALES,
  off,
  on,
  openMap,
  pick,
  plain,
  SAMPLE,
  shareOf,
  stateOf,
  stop,
  stops,
  STOPS,
  test,
  watchPage,
} from './support.ts';

/** The path on the test server of an address of the public site. */
const local = (address: string): string => address.replace(SITE, '');

/** A tool as a page gives it to the browser. */
interface Registered {
  name: string;
  description: string;
  inputSchema: { type: string; properties: Record<string, unknown>; required?: string[] };
  annotations: { readOnlyHint: boolean };
  execute(input: unknown): Promise<string>;
}

/** Gives the page a browser part that takes tools, as a browser with WebMCP does. `place` is where that part lives. */
async function withModelContext(page: Page, place: 'document' | 'navigator' = 'document'): Promise<void> {
  await page.addInitScript((owner) => {
    const tools: unknown[] = [];
    const modelContext = { tools, registerTool: (tool: unknown) => Promise.resolve(void tools.push(tool)) };
    Object.defineProperty(owner === 'document' ? document : navigator, 'modelContext', { value: modelContext });
  }, place);
}

const toolNames = (page: Page): Promise<string[]> =>
  page.evaluate(
    () =>
      (document as unknown as { modelContext?: { tools: Registered[] } }).modelContext?.tools.map(
        (tool) => tool.name,
      ) ?? [],
  );

/** Calls a tool as an agent does and reads its answer. An error of the tool comes back as `{ error }`. */
const call = <Answer>(
  page: Page,
  name: string,
  input: unknown = {},
  place: 'document' | 'navigator' = 'document',
): Promise<Answer & { error?: string }> =>
  page.evaluate(
    async ([tool, argument, owner]) => {
      const host = (owner === 'document' ? document : navigator) as unknown as {
        modelContext: { tools: Registered[] };
      };
      const found = host.modelContext.tools.find((item) => item.name === tool);
      if (!found) return { error: `no tool ${tool}` };
      try {
        return JSON.parse(await found.execute(argument)) as unknown;
      } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
      }
    },
    [name, input, place] as const,
  ) as Promise<Answer & { error?: string }>;

interface StopAnswer {
  stop: string;
  title: string;
  place: string;
  years: string;
  kind: string;
  lines: string[];
  state: string;
  share?: number;
}

test.describe('files for AI agents', () => {
  test('llms.txt is a text file with one title, and each of its links to the site opens', async ({ request }) => {
    const response = await request.get('/llms.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');
    const text = await response.text();
    expect(text.startsWith('# Anna Zezulka\n')).toBe(true);

    const links = [...text.matchAll(/\]\(((?:https:\/\/|mailto:)[^)\s]+)\)/g)].map((match) => match[1] ?? '');
    expect(links).toHaveLength(9);
    const pages = links.filter((link) => link.startsWith(SITE));
    expect(pages).toHaveLength(6);
    for (const address of pages) expect((await request.get(local(address))).status(), address).toBe(200);
  });

  for (const locale of LOCALES) {
    test(`the profile as Markdown (${locale}) has each line and each stop of the page`, async ({ page, request }) => {
      const response = await request.get(`${home(locale)}profile.md`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/markdown');
      const text = await response.text();
      expect(text.startsWith('# Anna Zezulka\n')).toBe(true);
      expect(text.match(/^### /gm)).toHaveLength(LINES.length + STOPS);

      // A program gets the same words as a person.
      await openMap(page, { locale });
      const titles = (await page.locator('.stop__title').allTextContents()).map(plain);
      const names = (await page.locator('.line[data-line] .line__name').allTextContents()).map(plain);
      expect(text.match(/^### .+$/gm)).toEqual([...names, ...titles].map((title) => `### ${title}`));
      for (const body of await page.locator('.stop__text').allTextContents()) expect(text).toContain(plain(body));
    });
  }

  for (const locale of LOCALES) {
    test(`the profile as JSON (${locale}) has each line and each stop of the page`, async ({ page, request }) => {
      const response = await request.get(`${home(locale)}profile.json`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      const data = (await response.json()) as {
        name: string;
        email: string;
        lines: { line: string; name: string }[];
        stops: { stop: string; title: string; text: string; start: string }[];
      };
      expect(data).toMatchObject({ name: 'Anna Zezulka', email: 'anna.zezulka@pm.me' });

      // A program gets the same words as a person, in the same order.
      await openMap(page, { locale });
      expect(data.lines.map(({ line }) => line)).toEqual([...LINES]);
      expect(data.lines.map(({ name }) => name)).toEqual(
        (await page.locator('.line[data-line] .line__name').allTextContents()).map(plain),
      );
      expect(data.stops.map(({ stop: name }) => name)).toEqual(ALL.map(({ id }) => id));
      expect(data.stops.map(({ title }) => title)).toEqual(
        (await page.locator('.stop__title').allTextContents()).map(plain),
      );
      expect(data.stops.map(({ text }) => text)).toEqual(
        (await page.locator('.stop__text').allTextContents()).map(plain),
      );
      expect(data.stops.map(({ start }) => start)).toEqual(
        await stops(page).evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.start)),
      );
    });
  }

  test('the catalogue of resources is JSON in two forms, and each resource exists', async ({ request }) => {
    const manifest = await request.get('/.well-known/ard.json');
    const older = await request.get('/.well-known/ai-catalog.json');
    for (const response of [manifest, older]) {
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
    }
    const { entries } = (await manifest.json()) as { entries: { url: string; identifier: string }[] };
    expect(Object.keys((await manifest.json()) as object)).toEqual(['entries']);
    expect(await older.json()).toMatchObject({ specVersion: '1.0', entries });
    expect(entries.length).toBeGreaterThan(0);
    for (const { url, identifier } of entries) expect((await request.get(local(url))).status(), identifier).toBe(200);
  });

  for (const locale of LOCALES) {
    test(`the page (${locale}) points to the catalogue and to its Markdown form, and says what it is`, async ({
      page,
    }) => {
      await page.goto(home(locale));
      await expect(page.locator('link[rel="ard"]')).toHaveAttribute('href', '/.well-known/ard.json');
      await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
        'href',
        `${home(locale)}profile.md`,
      );

      const blocks = page.locator('script[type="application/ld+json"]');
      await expect(blocks).toHaveCount(1);
      const data = JSON.parse((await blocks.textContent()) ?? '') as {
        '@type': string;
        inLanguage: string;
        url: string;
        mainEntity: { '@type': string; name: string; sameAs: string[]; email: string };
      };
      expect(data['@type']).toBe('ProfilePage');
      expect(data.inLanguage).toBe(locale);
      expect(data.url).toBe(await page.locator('link[rel="canonical"]').getAttribute('href'));
      expect(data.mainEntity).toMatchObject({
        '@type': 'Person',
        name: 'Anna Zezulka',
        sameAs: [await page.locator('.sign .contact__linkedin').getAttribute('href')],
        email: await page.locator('.sign .contact__email').getAttribute('href'),
      });
    });
  }
});

test.describe('tools of the map for an AI agent', () => {
  test('the page gives its five tools to the browser', async ({ page }) => {
    const { problems } = watchPage(page);
    await withModelContext(page);
    await openMap(page);
    expect(await toolNames(page)).toEqual(['list_lines', 'list_stops', 'get_stop', 'show_line', 'get_contact']);

    const schemas = await page.evaluate(() =>
      (document as unknown as { modelContext: { tools: Registered[] } }).modelContext.tools.map(
        ({ name, description, inputSchema, annotations }) => ({ name, description, inputSchema, annotations }),
      ),
    );
    for (const { name, description, inputSchema, annotations } of schemas) {
      expect(description.length, name).toBeGreaterThan(40);
      expect(inputSchema.type, name).toBe('object');
      expect(typeof annotations.readOnlyHint, name).toBe('boolean');
    }
    expect(problems).toEqual([]);
  });

  for (const locale of LOCALES) {
    test(`list_lines gives the name, the skills and the number of stops of each line (${locale})`, async ({ page }) => {
      await withModelContext(page);
      await openMap(page, { locale });
      const { lines } = await call<{ lines: { line: string; name: string; skills: string[]; stops: number }[] }>(
        page,
        'list_lines',
      );
      // The tool gives what the page shows, as text with ordinary spaces and without the commas of the page.
      expect(lines).toEqual(
        content(locale).lines.map(({ id, name, skills }) => ({
          line: id,
          name: plain(name),
          skills: skills.map(plain),
          stops: on(id).length,
        })),
      );
      for (const { line, name, skills } of lines) {
        expect(`${name}${skills.join('')}`, line).not.toMatch(/\u00a0|\n|,$/);
      }
    });
  }

  test('list_stops gives each stop with its state today, and the stops of one line', async ({ page }) => {
    await withModelContext(page);
    await openMap(page);

    const all = await call<{ stops: StopAnswer[] }>(page, 'list_stops');
    expect(all.stops).toHaveLength(STOPS);
    // Each stop of the page, in the order of the page, with its state and its share on the day of the tests.
    expect(all.stops).toEqual(
      ALL.map((item) => ({
        stop: item.id,
        title: plain(item.title),
        place: plain(item.place),
        years: plain(item.years),
        kind: item.kindName,
        lines: [...item.lines],
        state: stateOf(item),
        ...(shareOf(item) === undefined ? {} : { share: shareOf(item) }),
      })),
    );
    expect(all.stops.filter(({ state }) => state === 'running')).toHaveLength(ACTIVE);

    for (const line of LINES) {
      const answer = await call<{ stops: StopAnswer[] }>(page, 'list_stops', { line });
      expect(
        answer.stops.map(({ stop: name }) => name),
        line,
      ).toEqual(on(line).map(({ id }) => id));
    }
    // The tool reads the map. It does not change what the reader sees.
    await expect(stops(page).filter({ visible: true })).toHaveCount(STOPS);

    expect((await call(page, 'list_stops', { line: 'all' })).error).toContain(
      `"line" must be one of: ${LINES.join(', ')}.`,
    );
  });

  test('get_stop gives the text, the skills and the link of one stop', async ({ page }) => {
    await withModelContext(page);
    await openMap(page);

    type Full = StopAnswer & { text: string; skills: string[]; link?: string };
    for (const item of ALL) {
      const answer = await call<Full>(page, 'get_stop', { stop: item.id });
      expect(answer, item.id).toMatchObject({
        stop: item.id,
        title: plain(item.title),
        years: plain(item.years),
        lines: [...item.lines],
        state: stateOf(item),
        text: plain(item.text),
        skills: item.skills.map(plain),
      });
      expect(answer.link, item.id).toBe(item.link);
      expect(answer.text, item.id).not.toMatch(/\u00a0|\n/);
    }
    // The answer for a stop with a link has the link, and the answer for a stop without a link has no such key.
    expect(await call<Full>(page, 'get_stop', { stop: SAMPLE.linked.id })).toHaveProperty('link', SAMPLE.linked.link);
    const bare = ALL.find(({ link }) => link === undefined);
    if (bare) expect(await call<Full>(page, 'get_stop', { stop: bare.id })).not.toHaveProperty('link');

    for (const input of [{ stop: 'none' }, { stop: 3 }, {}, undefined]) {
      expect((await call(page, 'get_stop', input)).error, JSON.stringify(input)).toContain(
        `"stop" must be one of: ${ALL.map(({ id }) => id).join(', ')}.`,
      );
    }
  });

  test('show_line selects one line on the screen, and "all" shows the full map again', async ({ page }) => {
    await withModelContext(page);
    await openMap(page);
    const selected = page.locator('.line__pick:checked');

    for (const line of LINES) {
      expect(await call(page, 'show_line', { line })).toEqual({ line, stops: on(line).length });
      // The tool selects one line: it clears the line that it selected before.
      await expect(pick(page, line)).toBeChecked();
      await expect(selected).toHaveCount(1);
      await expect(stop(page, on(line)[0]?.id ?? '')).toBeVisible();
      await expect(stop(page, off(line).id)).toBeHidden();
      await expect(page.locator(`.line[data-line="${line}"] .line__skills`)).toBeVisible();
      // The address of the page follows the tool, as it follows a click.
      expect(new URL(page.url()).search).toBe(`?line=${line}`);
    }

    expect(await call(page, 'show_line', { line: 'all' })).toEqual({ line: 'all', stops: STOPS });
    await expect(selected).toHaveCount(0);
    await expect(stops(page).filter({ visible: true })).toHaveCount(STOPS);
    expect(new URL(page.url()).search).toBe('');

    expect((await call(page, 'show_line', { line: 'tram' })).error).toContain(
      `"line" must be one of: ${[...LINES, 'all'].join(', ')}.`,
    );
    await expect(selected).toHaveCount(0);
  });

  test('get_contact gives the LinkedIn profile and the one e-mail address', async ({ page }) => {
    await withModelContext(page);
    await openMap(page);
    expect(await call(page, 'get_contact')).toEqual({
      name: 'Anna Zezulka',
      linkedin: await page.locator('.sign .contact__linkedin').getAttribute('href'),
      email: 'anna.zezulka@pm.me',
    });
  });

  test('a browser that keeps the tools on navigator gets them too', async ({ page }) => {
    await withModelContext(page, 'navigator');
    await openMap(page);
    expect((await call<{ lines: unknown[] }>(page, 'list_lines', {}, 'navigator')).lines).toHaveLength(LINES.length);
  });

  test('a browser that refuses the tools has a map that works', async ({ page }) => {
    const { problems } = watchPage(page);
    await page.addInitScript(() => {
      const refuse = (): never => {
        throw new Error('no tools here');
      };
      Object.defineProperty(document, 'modelContext', { value: { registerTool: refuse } });
    });
    await openMap(page);
    const line = LINES[0];
    await pick(page, line).check();
    await expect(stop(page, off(line).id)).toBeHidden();
    expect(problems).toEqual([]);
  });
});
