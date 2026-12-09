import { Fragment } from 'react';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../../components/ArticleShell';
import { projectImage, site } from '../../lib/site';

const headings = ['The question', 'The approach', 'My contribution', 'The details', 'Concept outcome'];

export const Route = createFileRoute('/work/$slug')({
  loader: ({ params }) => {
    const index = site.projects.findIndex(p => p.slug === params.slug);
    if (index < 0) throw notFound();
    return { index };
  },
  head: ({ loaderData, params }) => {
    const project = loaderData ? site.projects[loaderData.index] : undefined;
    return project ? articleHead(project.title, project.description[0], `/work/${params.slug}/`) : {};
  },
  component: Project,
});

function Project() {
  const { index } = Route.useLoaderData();
  const project = site.projects[index];
  const facts = [
    ['Context', `${site.companies[project.companyId].name} · ${project.label}`],
    ['Focus', project.sector], ['Contribution', project.role], ['Period', project.year],
  ];
  return (
    <ArticleShell heading={project.title} description={project.description[0]}>
      <p className="project-disclosure">{site.copy.en.demoNotice}</p>
      <dl className="project-facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <img className="article-image" src={projectImage(project, index)} width={720} height={405} alt={`Abstract illustration for ${project.title}`} />
      {project.body.map((paragraph, i) => (
        <Fragment key={i}>{i < headings.length && <h2>{headings[i]}</h2>}<p>{paragraph}</p></Fragment>
      ))}
      <h2>Areas of contribution</h2>
      <ul className="contribution-list">{project.contributions.map(item => <li key={item}>{item}</li>)}</ul>
    </ArticleShell>
  );
}
