import { Arrow, BeforeAfter, Bar } from './BeforeAfter';

export function ReportsIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'Notes gathered and typed up by hand.',
        children: (
          <div className="ba-pile">
            {[0, 1, 2].map(i => <div key={i} className="ba-card ba-sheet"><Bar w={80} /><Bar w={60} /><Bar w={70} /></div>)}
            <span className="ba-icon ba-pencil">✎</span>
          </div>
        ),
      }}
      after={{
        caption: 'Fill in a form, get a finished report.',
        children: (
          <div className="ba-row">
            <div className="ba-card"><Bar w={50} /><i className="ba-field" /><Bar w={40} /><i className="ba-field" /></div>
            <Arrow />
            <div className="ba-card ba-page"><span className="ba-badge">PDF</span><Bar w={90} accent /><Bar w={80} /><Bar w={85} /><Bar w={60} /></div>
          </div>
        ),
      }}
    />
  );
}
