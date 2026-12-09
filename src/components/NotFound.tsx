import { ArticleShell } from './ArticleShell';

export const NotFound = () => (
  <ArticleShell heading="This page has moved." description="The address may have changed. You can find the work and writing on the homepage." footer="">
    <p><a href="/">Return home →</a></p>
  </ArticleShell>
);
