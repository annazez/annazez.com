/** /cs/profile.json: the Czech content of the map as data. */
import type { APIRoute } from 'astro';

import { profileData } from '../../lib/agents.ts';

export const GET: APIRoute = () => Response.json(profileData('cs'));
