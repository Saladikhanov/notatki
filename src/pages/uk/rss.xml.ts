import type { APIRoute } from 'astro';
import { feedResponse } from '../../lib/seo/feed-endpoint.ts';

export const GET: APIRoute = ({ site }) => feedResponse('uk', site!);
