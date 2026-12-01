/**
 * Entry point of the page: the lines of the address, the state of today, the stop of the address, the print form
 * and the tools for an AI agent.
 */
import { required } from './dom.ts';
import { keepLines } from './lines.ts';
import { showToday } from './live.ts';
import { mapTools } from './map-tools.ts';
import { openForPrint } from './print.ts';
import { openTarget } from './target.ts';
import { offerTools } from './tools.ts';

const map = required<HTMLElement>('[data-map]');

keepLines(map);
showToday(map, Date.now());
openTarget(map);
openForPrint(map);
offerTools(mapTools(map));
