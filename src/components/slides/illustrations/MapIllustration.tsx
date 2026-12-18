import { BeforeAfter, Bar } from './BeforeAfter';

export function MapIllustration() {
  return (
    <BeforeAfter
      before={{
        caption: 'Cross-checking tables to find one vehicle.',
        children: (
          <div className="ba-tables">
            {[0, 1, 2].map(i => <div key={i} className="ba-card ba-table"><Bar w={90} /><Bar w={90} /><Bar w={90} /></div>)}
          </div>
        ),
      }}
      after={{
        caption: 'Pick it on the map, details open beside it.',
        children: (
          <div className="ba-row">
            <div className="ba-card ba-map">
              <i className="ba-pin" style={{ left: '20%', top: '30%' }} />
              <i className="ba-pin is-on" style={{ left: '55%', top: '50%' }} />
              <i className="ba-pin" style={{ left: '35%', top: '70%' }} />
            </div>
            <div className="ba-card ba-drawer"><Bar w={70} accent /><Bar w={90} /><Bar w={60} /><Bar w={80} /></div>
          </div>
        ),
      }}
    />
  );
}
