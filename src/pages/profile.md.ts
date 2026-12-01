/** /profile.md: the English content of the map as one Markdown text. */
import type { APIRoute } from 'astro';

import { profileText } from '../lib/agents.ts';

export const GET: APIRoute = () =>
  new Response(profileText('en'), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
