import { Fragment, type CSSProperties } from 'react';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../../components/ArticleShell';
import { FlowDiagram } from '../../components/slides/FlowDiagram';
import { localized, projectImage, site } from '../../lib/site';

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
  if (project.problem || project.built || project.diagram) return <CaseStudy project={project} />;
  return <Legacy project={project} index={index} />;
}

function CaseStudy({ project }: { project: (typeof site.projects)[number] }) {
  const en = (v: Parameters<typeof localized>[0]) => localized(v, 'en');
  const p = project.palette;
  const style = p ? ({ '--accent': p.accent, '--accent-2': p.accent2, '--accent-3': p.accent3 } as CSSProperties) : undefined;
  const kicker = [site.companies[project.companyId].name, project.period ?? project.year].join(' · ');
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main className="article-shell" id="main">
        <article data-work-hero={project.slug} style={style}>
          <p className="work-kicker" style={{ color: 'var(--accent)' }}>{kicker}</p>
          <h1 id="work-title" tabIndex={-1}>{project.title}</h1>
          <p className="work-one-liner">{en(project.oneLiner ?? project.description)}</p>
          {project.problem && <section><h2>Problem</h2><p>{en(project.problem)}</p></section>}
          {project.built?.map(g => (
            <section key={en(g.title)}>
              <h2>{en(g.title)}</h2>
              <ul>{g.items.map(i => <li key={en(i)}>{en(i)}</li>)}</ul>
            </section>
          ))}
          {project.diagram && p && <section><FlowDiagram diagram={project.diagram} palette={p} /></section>}
          {project.stack && <ul className="work-stack" aria-label="Stack">{project.stack.map(t => <li key={t}>{t}</li>)}</ul>}
          <p><a href={`/#work-${project.slug}`}>← Back to portfolio</a></p>
        </article>
      </main>
    </>
  );
}

function Legacy({ project, index }: { project: (typeof site.projects)[number]; index: number }) {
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
