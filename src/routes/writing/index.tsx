import { createFileRoute } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../../components/shared/ArticleShell';
import { articleURL, site } from '../../lib/site';

export const Route = createFileRoute('/writing/')({
  head: () => articleHead(site.copy.en.writingHeading, site.copy.en.writingIntro, '/writing/'),
  component: () => (
    <ArticleShell heading={site.copy.en.writingHeading} description={site.copy.en.writingIntro} backTo="writing">
      {site.articles.map(article => (
        <section key={article.slug}>
          <h2><a href={articleURL(article)}>{article.title}</a></h2>
          <p>{article.description[0]}</p>
        </section>
      ))}
    </ArticleShell>
  ),
});
