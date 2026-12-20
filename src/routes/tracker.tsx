import { createFileRoute } from '@tanstack/react-router';
import { Tracker } from '../components/tracker/Tracker';
import trackerCss from '../styles/tracker.css?url';

// Private job tracker. Not linked anywhere, left out of the sitemap, and kept out of search results.
export const Route = createFileRoute('/tracker')({
  head: () => ({
    meta: [{ title: 'Tracker' }, { name: 'robots', content: 'noindex, nofollow' }],
    links: [{ rel: 'stylesheet', href: trackerCss }],
  }),
  component: Tracker,
});
