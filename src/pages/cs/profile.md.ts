/** /cs/profile.md: the Czech content of the map as one Markdown text. */
import type { APIRoute } from 'astro';

import { profileText } from '../../lib/agents.ts';

export const GET: APIRoute = () =>
  new Response(profileText('cs'), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
