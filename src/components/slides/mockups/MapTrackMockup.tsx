import { PhoneFrame } from './PhoneFrame';

export function MapTrackMockup() {
  return (
    <div className="mockup mockup-maptrack" aria-hidden="true">
      <PhoneFrame>
        <div className="mt-map">
          <svg viewBox="0 0 100 160" preserveAspectRatio="none">
            <path className="mt-river" d="M-5 118 C 25 104, 40 128, 70 112 S 100 96, 110 100" />
            <path className="mt-route" d="M18 140 L18 104 L46 92 L46 58 L78 44 L78 20" />
          </svg>
          <span className="mt-pin" style={{ left: '18%', top: '87%' }} />
          <span className="mt-pin" style={{ left: '46%', top: '57%' }} />
          <span className="mt-pin mt-pin--live" style={{ left: '78%', top: '27%' }} />
          <div className="mt-search">Search area</div>
        </div>
        <div className="mt-report">
          <span className="mt-dot" />
          <span><b>Report #128</b><small>Road damage · Verified</small></span>
        </div>
      </PhoneFrame>
    </div>
  );
}
