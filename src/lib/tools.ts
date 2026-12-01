/**
 * The tools that the page gives to an AI agent in the browser (WebMCP, `document.modelContext`).
 * This file holds what the agent reads about each tool: its name, its description and the shape of its input.
 * The script of the page adds the work of each tool (`src/scripts/map-tools.ts`).
 */

/** What an agent reads before it calls a tool. */
export interface ToolSpec {
  /** 1 to 128 characters: letters, digits, `_`, `-` and `.`. */
  name: string;
  /** A short label for a list of tools. */
  title: string;
  /** What the tool does and when to use it. */
  description: string;
  /** JSON Schema of the input object. */
  inputSchema: object;
  annotations: {
    /** True if the tool only reads: it changes nothing on the page and sends nothing. */
    readOnlyHint: boolean;
  };
}

/** A tool with its work. `run` gets the input object and gives a value that JSON can hold. */
export interface Tool extends ToolSpec {
  readonly run: (input: Record<string, unknown>) => unknown;
}

/** The part of the browser that takes the tools. */
export interface ModelContext {
  registerTool(tool: ToolSpec & { execute(input: unknown): Promise<string> }): unknown;
}

const NO_INPUT = { type: 'object', properties: {}, additionalProperties: false } as const;

/** The input of a tool that takes one name from a list. The name is necessary only if `required` is true. */
const oneName = (name: string, names: readonly string[], description: string, required: boolean): object => ({
  type: 'object',
  properties: { [name]: { type: 'string', enum: [...names], description } },
  ...(required ? { required: [name] } : {}),
  additionalProperties: false,
});

/** The value of `show_line` that clears the selection, so the map shows each line again. */
export const ALL_LINES = 'all';

/** The tools of the map. `lines` and `stops` are the names that a tool accepts. */
export function mapToolSpecs(
  lines: readonly string[],
  stops: readonly string[],
): Record<'listLines' | 'listStops' | 'getStop' | 'showLine' | 'getContact', ToolSpec> {
  return {
    listLines: {
      name: 'list_lines',
      title: 'List the lines',
      description: `Lists the ${lines.length} lines of the map of the work of Anna Zezulka. Each line is one field of her work. A line has its name, her skills in that field and the number of its stops.`,
      inputSchema: NO_INPUT,
      annotations: { readOnlyHint: true },
    },
    listStops: {
      name: 'list_stops',
      title: 'List the stops',
      description: `Lists the ${stops.length} stops of the map, the newest first: each job, project, course, programme and award of Anna Zezulka. A stop has its name, its title, its place, its years, its lines and its state today. Give a line to get only the stops of that line.`,
      inputSchema: oneName('line', lines, 'Name of a line, from list_lines.', false),
      annotations: { readOnlyHint: true },
    },
    getStop: {
      name: 'get_stop',
      title: 'Read a stop',
      description:
        'Gives all that the map says about one stop: the description, the skills, the lines and the link. Call list_stops first to find the name of the stop.',
      inputSchema: oneName('stop', stops, 'Name of the stop, from list_stops.', true),
      annotations: { readOnlyHint: true },
    },
    showLine: {
      name: 'show_line',
      title: 'Show one line',
      description: `Selects one line on the screen: the map then shows only the stops of that line, with the skills of that field. The value "${ALL_LINES}" clears the selection and shows each line again. Call list_lines first to find the name of the line.`,
      inputSchema: oneName('line', [...lines, ALL_LINES], `Name of a line, or "${ALL_LINES}".`, true),
      annotations: { readOnlyHint: false },
    },
    getContact: {
      name: 'get_contact',
      title: 'Read the contact',
      description:
        'Gives the two ways to reach Anna Zezulka: the address of her LinkedIn profile, which holds the full record of her work, and her e-mail address.',
      inputSchema: NO_INPUT,
      annotations: { readOnlyHint: true },
    },
  };
}

/** Text for an agent: ordinary spaces only, one between two words. The page uses non-breaking spaces for the eye. */
export const plainText = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** The name that a tool got under `name`. A value that is not in the list is an error that the agent can read. */
export function nameFrom<Name extends string>(
  input: Record<string, unknown>,
  name: string,
  names: readonly Name[],
): Name {
  const found = names.find((item) => item === input[name]);
  if (found === undefined) throw new RangeError(`"${name}" must be one of: ${names.join(', ')}.`);
  return found;
}

/**
 * Gives the tools to the browser. A browser without WebMCP, or a browser that refuses a tool, changes nothing on the page.
 * The answer of a tool goes to the agent as JSON text.
 */
export function registerTools(context: Partial<ModelContext> | undefined, tools: readonly Tool[]): void {
  for (const { run, ...spec } of tools) {
    const execute = async (input: unknown): Promise<string> =>
      JSON.stringify(await run(typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {}));
    try {
      // New browsers give a promise, the first ones gave nothing. A browser without WebMCP has nothing to call.
      void Promise.resolve(context?.registerTool?.({ ...spec, execute })).catch(() => undefined);
    } catch {
      // The page works without the tool.
    }
  }
}
