/**
 * The lines of the map: one line for each field of work.
 * The order is the order of the lanes, from the left. Fields that share many stops are neighbours,
 * so the link between the lanes of a shared stop is short.
 */
export const lines = ['inclusion', 'communication', 'ecology', 'it', 'psychology', 'business'] as const;
export type LineId = (typeof lines)[number];
