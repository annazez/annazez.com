/** /llms.txt: the guide to the site for language models. */
import type { APIRoute } from 'astro';

import { llmsText } from '../lib/agents.ts';

export const GET: APIRoute = () =>
  new Response(llmsText(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
