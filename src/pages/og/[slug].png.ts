import type { APIRoute } from 'astro';
import { cardResponse, cardStaticPaths } from '../../lib/seo/card-endpoint.ts';

export const getStaticPaths = () => cardStaticPaths('en');
export const GET: APIRoute = ({ props, site }) => cardResponse(props.post, 'en', site!);
