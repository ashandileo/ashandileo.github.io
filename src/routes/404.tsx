import { createFileRoute } from '@tanstack/react-router';
import { articleHead } from '../components/shared/ArticleShell';
import { NotFound } from '../components/shared/NotFound';

// Prerendered to /404.html for static hosts.
export const Route = createFileRoute('/404')({
  head: () => articleHead('This page has moved.', 'The address may have changed.', '/404.html'),
  component: NotFound,
});
