import type { ReactNode } from 'react';
import { useInView } from '../../hooks/useInView';

/* One small drawing per project feature or story, in the same hand as SkillArt: the a-* classes in theme.css
   set the colors. Line and fill follow the text color, so they work on
   the cards and on the light detail page. The id is the `icon` in content/site.json. */

/** An order slip travels into the outlet's cash register. */
const Pos = () => (
  <>
    <g className="fa-pos-slip"><path className="a-soft a-line" d="M3 8h22v31l-3.700-3-3.600 3-3.700-3-3.600 3-3.700-3L3 39z" />
    <path className="a-line" d="M9 16h10M9 23h6" /></g>
    <path className="a-goldline fa-pos-arrow" d="M31 24h12M38 18.500l5.500 5.500-5.500 5.500" />
    <rect className="a-soft a-line" x="54" y="5" width="26" height="17" rx="3.500" />
    <path className="a-line" d="M67 22v7" />
    <path className="a-soft a-line" d="M54 29h26l5 14H49z" />
    <rect className="a-gold fa-pos-screen" x="59" y="10" width="16" height="7" rx="2" />
    <path className="a-line" d="M60 36h14" />
  </>
);

/** A phone showing a QR code, then the order's steps ticking off. */
const Qris = () => (
  <>
    <rect className="a-soft a-line" x="4" y="2" width="28" height="44" rx="6" />
    <rect className="a-fill" x="9.500" y="10" width="7" height="7" rx="1.500" /><rect className="a-fill" x="19.500" y="10" width="7" height="7" rx="1.500" /><rect className="a-fill" x="9.500" y="20" width="7" height="7" rx="1.500" />
    <g className="fa-qr-blink"><rect className="a-gold" x="19.500" y="20" width="3" height="3" /><rect className="a-gold" x="23.500" y="24" width="3" height="3" /></g>
    <path className="a-line" d="M11 36h14" />
    <path className="a-line" d="M48 13v22" opacity=".5" />
    <circle className="a-gold fa-step fa-step-1" cx="48" cy="9" r="5" /><circle className="a-gold fa-step fa-step-2" cx="48" cy="24" r="5" /><circle className="a-card a-line" cx="48" cy="39" r="4.500" /><circle className="a-gold fa-step fa-step-3" cx="48" cy="39" r="5" />
    <path className="a-line" d="M60 9h24M60 24h17" /><path className="a-line" d="M60 39h21" opacity=".5" />
  </>
);

/** A paper form becomes a digital form, with a spark for the AI in between. */
const Report = () => (
  <>
    <path className="a-line fa-notes" d="M4 14h15M4 24h10M4 34h15" opacity=".6" />
    <path className="a-gold fa-spark" d="M34 11c1.300 8.500 4 11.500 12 13-8 1.500-10.700 4.500-12 13-1.300-8.500-4-11.500-12-13 8-1.500 10.700-4.500 12-13z" />
    <path className="a-soft a-line" d="M54 3h20l10 10v32H54z" /><path className="a-line" d="M74 3v10h10" />
    <path className="a-line" d="M61 13h6" />
    <rect className="a-fill fa-bar fa-bar-1" x="61" y="29" width="4" height="9" rx="1" /><rect className="a-gold fa-bar fa-bar-2" x="67" y="20" width="4" height="18" rx="1" /><rect className="a-fill fa-bar fa-bar-3" x="73" y="25" width="4" height="13" rx="1" />
  </>
);

/** The phone keeps its records while the link is down, then syncs them to the cloud. */
const Offline = () => (
  <>
    <rect className="a-soft a-line" x="4" y="2" width="26" height="44" rx="6" />
    <path className="a-goldline fa-check fa-check-1" d="M10 14l2.500 2.500 4-5" /><path className="a-goldline fa-check fa-check-2" d="M10 25l2.500 2.500 4-5" /><path className="a-line" d="M21 14h3M21 25h3M11 36h12" />
    <path className="a-soft a-line" d="M50 40a9.500 9.500 0 0 1-.5-19A13 13 0 0 1 74.500 18 11 11 0 0 1 76 40z" />
    <path className="a-goldline fa-upload" d="M63 35V24M58 28.500l5-5 5 5" />
  </>
);

/** A name badge on its lanyard: joining the team. */
const Badge = () => (
  <>
    <path className="a-line" d="M18 2l11 11L40 2" />
    <rect className="a-soft a-line" x="6" y="13" width="46" height="32" rx="5" />
    <rect className="a-gold" x="24" y="10" width="10" height="6" rx="2" />
    <circle className="a-fill" cx="18" cy="26" r="4" /><path className="a-fill" d="M11 39c0-5 3-7.500 7-7.500s7 2.500 7 7.500z" />
    <path className="a-line" d="M32 26h13M32 34h8" />
  </>
);

/** A cup of milk tea, and the QR code that orders it. */
const Tea = () => (
  <>
    <path className="a-line" d="M20 12l3-10h6" />
    <path className="a-soft a-line" d="M7 15h26l-3.500 31h-19z" /><path className="a-line" d="M4 13h32" />
    <circle className="a-gold" cx="15" cy="39" r="2.500" /><circle className="a-gold" cx="21.500" cy="40" r="2.500" /><circle className="a-gold" cx="18" cy="33" r="2.500" /><circle className="a-gold" cx="25" cy="34" r="2.500" />
    <path className="a-line" d="M46 16v-6h6M76 10h6v6M82 36v6h-6M52 42h-6v-6" />
    <rect className="a-fill" x="53" y="17" width="8" height="8" rx="1.500" /><rect className="a-fill" x="67" y="17" width="8" height="8" rx="1.500" /><rect className="a-fill" x="53" y="28" width="8" height="8" rx="1.500" />
    <rect className="a-gold" x="67" y="28" width="3.500" height="3.500" /><rect className="a-gold" x="71.500" y="32.500" width="3.500" height="3.500" />
  </>
);

/** A shield, and the findings closed behind it. */
const Shield = () => (
  <>
    <path className="a-soft a-line" d="M22 3l17 6v13c0 11-7 18.500-17 23C12 40.500 5 33 5 22V9z" />
    <path className="a-goldline" d="M14 23l6 6 11-12" />
    <circle className="a-gold" cx="52" cy="13" r="3" /><circle className="a-gold" cx="52" cy="25" r="3" /><circle className="a-gold" cx="52" cy="37" r="3" />
    <path className="a-line" d="M61 13h22M61 25h15M61 37h19" />
  </>
);

/** Orders growing, outlet by outlet. */
const Growth = () => (
  <>
    <path className="a-line" d="M4 45h62" />
    <rect className="a-soft a-line" x="8" y="33" width="9" height="12" rx="1.500" /><rect className="a-soft a-line" x="23" y="28" width="9" height="17" rx="1.500" /><rect className="a-soft a-line" x="38" y="22" width="9" height="23" rx="1.500" /><rect className="a-gold" x="53" y="16" width="9" height="29" rx="1.500" />
    <path className="a-goldline" d="M8 23l15-6 12-5 17-8M44 3l9 .5-4 8" />
  </>
);

/** A laptop with code on it: freelance work. */
const Laptop = () => (
  <>
    <rect className="a-soft a-line" x="12" y="5" width="50" height="32" rx="4" />
    <path className="a-line" d="M4 43h66M28 15l-6 6 6 6M46 15l6 6-6 6" />
    <path className="a-goldline" d="M40 13l-6 16" />
  </>
);

/** A folded map with a route and the asset it leads to. */
const AssetMap = () => (
  <>
    <path className="a-soft a-line" d="M4 12l20-6 22 6 20-6v32l-20 6-22-6-20 6z" /><path className="a-line" d="M24 6v32M46 12v5M46 36v8" opacity=".5" />
    <path className="a-line a-dash" d="M11 34c6-10 14-2 21-5" />
    <path className="a-gold" d="M46 35s9-8.500 9-15.500a9 9 0 0 0-18 0C37 26.500 46 35 46 35z" /><circle className="a-fill" cx="46" cy="19.500" r="3" />
  </>
);

const art: Record<string, () => ReactNode> = {
  pos: Pos, qris: Qris, form: Report, offline: Offline,
  badge: Badge, tea: Tea, shield: Shield, growth: Growth, laptop: Laptop, map: AssetMap,
};

/** `animate` plays the drawing's loop (pos, qris, report and offline have one); it starts once the art scrolls into view. */
export function FeatureArt({ id, animate = false }: { id: string; animate?: boolean }) {
  const Drawing = art[id];
  const [ref, inView] = useInView<SVGSVGElement>();
  const cls = `feature-art${animate && inView ? ' is-playing' : ''}`;
  return Drawing ? <svg ref={ref} className={cls} viewBox="0 0 88 48" aria-hidden="true"><Drawing /></svg> : null;
}
