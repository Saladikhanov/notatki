import { PodcastPlayer } from './podcast-element.ts';

if (!customElements.get('podcast-player')) customElements.define('podcast-player', PodcastPlayer);
