import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArticleShell, articleHead } from '../../components/shared/ArticleShell';
import { Gallery } from '../../components/shared/Gallery';
import { StorySections } from '../../components/shared/StorySections';
import { FlowDiagram } from '../../components/slides/FlowDiagram';
import { paletteStyle } from '../../components/slides/ProjectSlide';
import { useZoomArrival } from '../../hooks/useZoomNavigate';
import { localized, projectImage, site } from '../../lib/site';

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
  useZoomArrival();
  const project = site.projects[index];
  if (project.problem || project.built || project.diagram) return <CaseStudy project={project} />;
  return <Legacy project={project} index={index} />;
}

function CaseStudy({ project }: { project: (typeof site.projects)[number] }) {
  const en = (v: Parameters<typeof localized>[0]) => localized(v, 'en');
  const p = project.palette;
  const style = paletteStyle(project);
  const kicker = [site.companies[project.companyId].name, project.period ?? project.year].join(' · ');
  const rec = site.experience.find(e => e.companyId === project.companyId && e.recommendation)?.recommendation;
  return (
    <ArticleShell heading={project.title} description={en(project.oneLiner ?? project.description)} heroSlug={project.slug} articleStyle={style} kicker={kicker}>
      {project.clientRenamed && <p className="project-disclosure">{site.copy.en.clientRenamed}</p>}
      {project.links && (
        <ul className="project-links">
          {project.links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener">{l.label} ↗</a></li>)}
        </ul>
      )}
      {project.embed && <iframe className="project-embed" src={project.embed} title={`${project.title} demo video`} loading="lazy" allowFullScreen />}
      {project.stories?.length ? <StorySections project={project} /> : (
        <>
          {project.problem && <section><h2>Problem</h2><p>{en(project.problem)}</p></section>}
          {project.built?.map(g => (
            <section key={en(g.title)}>
              <h2>{en(g.title)}</h2>
              <ul>{g.items.map(i => <li key={en(i)}>{en(i)}</li>)}</ul>
            </section>
          ))}
        </>
      )}
      {/* Illustrated stories already explain each feature, so the big diagram would only repeat them. */}
      {project.diagram && p && !project.stories?.some(s => s.illustration) && <section><FlowDiagram diagram={project.diagram} palette={p} focusable /></section>}
      {rec && (
        <section>
          <h2>Letter of recommendation</h2>
          <figure className="work-recommendation">
            <blockquote><p>“{en(rec.quote)}”</p></blockquote>
            <figcaption>— {rec.author}, {rec.title} · <a href={rec.letter} target="_blank" rel="noopener">{en(rec.letterLabel)}</a></figcaption>
          </figure>
        </section>
      )}
      {project.gallery && (
        <section>
          <h2>Gallery</h2>
          <Gallery photos={project.gallery} />
        </section>
      )}
      {project.stack && <ul className="work-stack" aria-label="Stack">{project.stack.map(t => <li key={t}>{t}</li>)}</ul>}
    </ArticleShell>
  );
}

function Legacy({ project, index }: { project: (typeof site.projects)[number]; index: number }) {
  const stack = project.stack ?? project.role.split(' · ');
  const facts = [['Type', project.label], ['Focus', project.sector], ['Year', project.year]];
  return (
    <ArticleShell heading={project.title} description={project.description[0]} workSlug={project.slug}>
      <dl className="project-facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {project.links && (
        <ul className="project-links">
          {project.links.map(l => <li key={l.url}><a href={l.url} target="_blank" rel="noopener">{l.label} ↗</a></li>)}
        </ul>
      )}
      {project.embed ? (
        <iframe className="project-embed" src={project.embed} title={`${project.title} demo video`} loading="lazy" allowFullScreen />
      ) : !project.gallery && <img className="article-image" src={projectImage(project, index)} width={720} height={405} alt={`Abstract illustration for ${project.title}`} />}
      <section>
        <h2>Overview</h2>
        {project.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </section>
      <section>
        <h2>What I built</h2>
        <ul className="contribution-list">{project.contributions.map(item => <li key={item}>{item}</li>)}</ul>
      </section>
      {project.gallery && (
        <section>
          <h2>Gallery</h2>
          <Gallery photos={project.gallery} />
        </section>
      )}
      <section>
        <h2>Stack</h2>
        <ul className="work-stack" aria-label="Stack">{stack.map(t => <li key={t}>{t}</li>)}</ul>
      </section>
    </ArticleShell>
  );
}
