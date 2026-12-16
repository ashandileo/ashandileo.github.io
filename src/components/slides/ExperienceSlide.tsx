import { companyHTML, site } from '../../lib/site';
import { CopyAction } from '../home/Writing';
import { Copy, Html, usePortfolio } from '../home/PortfolioContext';
import { SlidePages } from './SlidePages';

export function ExperienceSlide() {
  const { t, ui } = usePortfolio();
  return (
    <section className="slide experience-slide" id="experience" data-slide aria-labelledby="experience-title">
      <div className="slide-inner">
        <Copy k="experienceHeading" as="h2" id="experience-title" className="slide-title" />
        <SlidePages
          items={site.experience}
          perPage={2}
          label={t('experienceHeading')}
          tag="ol"
          listClassName="timeline"
          render={(item, i) => (
            <li key={i} className="timeline-item">
              <span className="timeline-period">{item.period}</span>
              <h3 className="timeline-role">{item.role}</h3>
              <Html as="p" className="timeline-company" html={companyHTML(item.companyId)} />
              <Html as="p" className="timeline-summary" html={t(`experience${i}Summary`)} />
              {item.stack && <ul className="chips" aria-label={ui.stack}>{item.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>}
            </li>
          )}
        />
        <div className="slide-links">
          <CopyAction k="linkedinHistory" className="text-link" href={site.profile.experienceUrl} />
          <CopyAction k="viewCv" className="text-link" href="/assets/documents/Ashandi_Leonadi_CV_2026.pdf" external={false} target="_blank" rel="noopener" type="application/pdf" />
        </div>
      </div>
    </section>
  );
}
