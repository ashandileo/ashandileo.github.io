import { Arrow, BeforeAfter, Bar, Check } from './BeforeAfter';

export function AuditIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'Paper checklists, results vary by hand.',
        children: (
          <div className="ba-card ba-sheet">
            {[70, 55, 80, 60].map(w => <div key={w} className="ba-line"><Check /><Bar w={w} /></div>)}
            <span className="ba-icon ba-pencil">✎</span>
          </div>
        ),
      }}
      after={{
        caption: 'Scan the tag, condition history builds itself.',
        children: (
          <div className="ba-row">
            <div className="ba-card ba-tag-scan"><i className="ba-code" /></div>
            <Arrow />
            <div className="ba-card ba-timeline">{[0, 1, 2, 3].map(i => <i key={i} className={i === 3 ? 'ba-dot is-on' : 'ba-dot'} />)}</div>
          </div>
        ),
      }}
    />
  );
}
