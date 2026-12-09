import type { APIRoute } from 'astro';
import { cardResponse, cardStaticPaths } from '../../../lib/seo/card-endpoint.ts';

export const getStaticPaths = () => cardStaticPaths('uk');
export const GET: APIRoute = ({ props, site }) => cardResponse(props.post, 'uk', site!);
