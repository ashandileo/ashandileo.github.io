import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../../components/shared/ArticleShell';
import { site } from '../../lib/site';

/** Articles without an external url are hosted on this site. */
const local = () => site.articles.filter(a => !a.url);

export const Route = createFileRoute('/writing/$slug')({
  loader: ({ params }) => {
    const article = local().find(a => a.slug === params.slug);
    if (!article) throw notFound();
    return { slug: article.slug };
  },
  head: ({ loaderData }) => {
    const article = local().find(a => a.slug === loaderData?.slug);
    return article ? articleHead(article.title, article.description[0], `/writing/${article.slug}/`) : {};
  },
  component: Article,
});

function Article() {
  const { slug } = Route.useLoaderData();
  const article = local().find(a => a.slug === slug)!;
  return (
    <ArticleShell heading={article.title} description={article.description[0]} backTo="writing">
      <p>{site.profile.name} · {article.date} · {article.readTime} min read</p>
      {(article.body ?? []).map((text, i) => <p key={i}>{text}</p>)}
    </ArticleShell>
  );
}
