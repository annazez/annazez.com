import Ajv2020 from 'ajv/dist/2020.js';
import { describe, expect, test, vi } from 'vitest';

import {
  ALL_LINES,
  mapToolSpecs,
  nameFrom,
  plainText,
  registerTools,
  type Tool,
  type ToolSpec,
} from '../../src/lib/tools.ts';

const LINES = ['it', 'ecology'];
const STOPS = ['lumi', 'telperion', 'buddy'];
const tools = mapToolSpecs(LINES, STOPS);
const specs: ToolSpec[] = Object.values(tools);
const ajv = new Ajv2020({ strict: true, allErrors: true });

describe('tools for an AI agent (WebMCP)', () => {
  test('each tool has a unique name of permitted characters, a title and a description', () => {
    expect(specs.map(({ name }) => name)).toEqual(['list_lines', 'list_stops', 'get_stop', 'show_line', 'get_contact']);
    for (const { name, title, description } of specs) {
      expect(name).toMatch(/^[\w.-]{1,128}$/);
      expect(title.trim(), name).not.toBe('');
      expect(description.length, name).toBeGreaterThan(40);
    }
  });

  test.each(specs)(
    '$name: the input schema is a valid JSON Schema of an object with no unknown fields',
    ({ inputSchema }) => {
      expect(ajv.validateSchema(inputSchema), JSON.stringify(ajv.errors)).toBe(true);
      expect(inputSchema).toMatchObject({ type: 'object', additionalProperties: false });
      const validate = ajv.compile(inputSchema);
      expect(validate({ unknown: 1 })).toBe(false);
    },
  );

  test('a tool without input accepts an empty object', () => {
    for (const { inputSchema } of [tools.listLines, tools.getContact, tools.listStops]) {
      expect(ajv.compile(inputSchema)({})).toBe(true);
    }
  });

  test('list_stops takes the name of a line, or no input', () => {
    const validate = ajv.compile(tools.listStops.inputSchema);
    expect(validate({ line: 'it' })).toBe(true);
    for (const wrong of [{ line: 'all' }, { line: 'IT' }, { line: 1 }]) {
      expect(validate(wrong), JSON.stringify(wrong)).toBe(false);
    }
  });

  test.each([
    ['get_stop', tools.getStop, 'stop', 'lumi', ['it', 'all']],
    ['show_line', tools.showLine, 'line', 'ecology', ['lumi', 'ALL']],
  ] as const)('%s takes one name of its list', (_, { inputSchema, description }, name, good, bad) => {
    const validate = ajv.compile(inputSchema);
    expect(validate({ [name]: good })).toBe(true);
    for (const wrong of [{}, ...bad.map((value) => ({ [name]: value })), { [name]: 1 }]) {
      expect(validate(wrong), JSON.stringify(wrong)).toBe(false);
    }
    expect(description).toMatch(/Call list_\w+ first/);
  });

  test('show_line also takes the value that shows each line again', () => {
    expect(ALL_LINES).toBe('all');
    expect(ajv.compile(tools.showLine.inputSchema)({ line: ALL_LINES })).toBe(true);
    expect(tools.showLine.description).toContain('"all"');
  });

  test('only the tool that changes the page is not read-only', () => {
    expect(specs.filter(({ annotations }) => !annotations.readOnlyHint).map(({ name }) => name)).toEqual(['show_line']);
  });

  test('the descriptions give the number of lines and stops', () => {
    expect(tools.listLines.description).toContain('2 lines');
    expect(tools.listStops.description).toContain('3 stops');
  });
});

describe('input and text of a tool', () => {
  test('a name of the list is taken, any other value is an error with a clear text', () => {
    expect(nameFrom({ line: 'ecology' }, 'line', LINES)).toBe('ecology');
    for (const value of ['all', 'IT', '', 1, null, undefined]) {
      expect(() => nameFrom({ line: value }, 'line', LINES)).toThrow('"line" must be one of: it, ecology.');
    }
  });

  test('plain text has ordinary single spaces', () => {
    expect(plainText(' since\u00a02026,  Ostrava\nand a\u00a0team ')).toBe('since 2026, Ostrava and a team');
  });
});

describe('registration of the tools', () => {
  const tool = (name: string, run: Tool['run']): Tool => ({ ...tools.listLines, name, run });

  test('each tool goes to the browser with its description, and its answer is JSON text', async () => {
    const registerTool = vi.fn((_: { name: string; execute(input: unknown): Promise<string> }) => Promise.resolve());
    registerTools({ registerTool }, [
      tool('one', () => ({ ok: true })),
      tool('two', (input) => Promise.resolve({ got: input })),
    ]);

    expect(registerTool).toHaveBeenCalledTimes(2);
    const [first, second] = registerTool.mock.calls.map(([registered]) => registered);
    expect(first).toMatchObject({
      name: 'one',
      description: tools.listLines.description,
      inputSchema: { type: 'object' },
      annotations: { readOnlyHint: true },
    });
    expect(first).not.toHaveProperty('run');
    await expect(first?.execute({})).resolves.toBe('{"ok":true}');
    await expect(second?.execute({ line: 'it' })).resolves.toBe('{"got":{"line":"it"}}');
    // An agent that sends no object gives an empty input.
    await expect(second?.execute(undefined)).resolves.toBe('{"got":{}}');
    await expect(second?.execute('text')).resolves.toBe('{"got":{}}');
    await expect(second?.execute(null)).resolves.toBe('{"got":{}}');
  });

  test('an error of a tool goes to the agent', async () => {
    const registerTool = vi.fn((_: { execute(input: unknown): Promise<string> }) => undefined);
    registerTools({ registerTool }, [tool('fails', () => nameFrom({}, 'stop', STOPS))]);
    await expect(registerTool.mock.calls[0]?.[0].execute({})).rejects.toThrow('"stop" must be one of');
  });

  test('a browser without WebMCP changes nothing', () => {
    const run = vi.fn();
    expect(() => registerTools(undefined, [tool('one', run)])).not.toThrow();
    expect(() => registerTools({}, [tool('one', run)])).not.toThrow();
    expect(run).not.toHaveBeenCalled();
  });

  test('a browser that refuses one tool still gets the next one', async () => {
    const names: string[] = [];
    const registerTool = vi.fn(({ name }: { name: string }) => {
      if (name === 'throws') throw new Error('refused');
      if (name === 'rejects') return Promise.reject(new Error('refused'));
      names.push(name);
      return Promise.resolve();
    });
    expect(() =>
      registerTools({ registerTool }, [tool('throws', vi.fn()), tool('rejects', vi.fn()), tool('good', vi.fn())]),
    ).not.toThrow();
    await Promise.resolve();
    expect(names).toEqual(['good']);
  });
});
