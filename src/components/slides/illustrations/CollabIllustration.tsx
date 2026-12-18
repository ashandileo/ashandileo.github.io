import { BeforeAfter, Bar, Check } from './BeforeAfter';

export function CollabIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'Edit one row at a time.',
        children: (
          <div className="ba-card">
            {[75, 60, 70, 55].map(w => <div key={w} className="ba-line"><Bar w={w} /><span className="ba-icon">✎</span></div>)}
          </div>
        ),
      }}
      after={{
        caption: 'Select many, act once, discuss in place.',
        children: (
          <div className="ba-card ba-collab">
            {[75, 60, 70].map(w => <div key={w} className="ba-line"><Check on /><Bar w={w} /></div>)}
            <span className="ba-button" />
            <span className="ba-bubble"><Bar w={80} /></span>
          </div>
        ),
      }}
    />
  );
}
