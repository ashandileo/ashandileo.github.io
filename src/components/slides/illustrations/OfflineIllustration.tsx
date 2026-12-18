import { BeforeAfter, Bar } from './BeforeAfter';

export function OfflineIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'No signal, nothing saved.',
        children: (
          <div className="ba-card ba-phone">
            <span className="ba-signal is-off"><i /><i /><i /></span>
            <span className="ba-error">✕</span>
            <Bar w={70} /><Bar w={50} />
          </div>
        ),
      }}
      after={{
        caption: 'Saved offline, synced when signal returns.',
        children: (
          <div className="ba-card ba-phone">
            <span className="ba-badge">OFFLINE</span>
            {[80, 65, 75].map(w => <div key={w} className="ba-line"><i className="ba-dot" /><Bar w={w} /></div>)}
            <span className="ba-sync">⟳</span>
          </div>
        ),
      }}
    />
  );
}
