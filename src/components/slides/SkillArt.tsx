import type { ReactNode } from 'react';

/* One drawing per business need. Colors come from the .skill-art classes in theme.css:
   a-line (cream stroke), a-fill (cream), a-soft (faint cream), a-gold and a-blue (Teazzi accents). */

/** An order leaves the app, waits in a queue, and is matched with the stored record. */
const Orders = () => (
  <>
    <path className="a-line a-dash" d="M62 52H88M150 52H178M201 74V104M178 128H150M88 128H62" />
    <rect className="a-blue a-edge" x="16" y="32" width="46" height="40" rx="9" />
    <path className="a-line" d="M32 45l-7 7 7 7M46 45l7 7-7 7" />
    <rect className="a-soft a-edge" x="88" y="34" width="62" height="36" rx="18" />
    <circle className="a-gold" cx="104" cy="52" r="7" /><circle className="a-gold" cx="121" cy="52" r="7" opacity=".7" /><circle className="a-gold" cx="138" cy="52" r="7" opacity=".4" />
    <rect className="a-soft a-edge" x="178" y="30" width="46" height="44" rx="9" />
    <path className="a-line" d="M188 43h26M188 52h26M188 61h14" />
    <rect className="a-gold" x="178" y="104" width="46" height="48" rx="9" />
    <path className="a-ink" d="M189 129l8 8 16-17" />
    <rect className="a-soft a-edge" x="88" y="110" width="62" height="36" rx="9" />
    <circle className="a-fill" cx="102" cy="128" r="4" /><path className="a-line" d="M114 122h26M114 134h18" />
    <path className="a-blue a-edge" d="M16 112v34c0 5 10 9 23 9s23-4 23-9v-34" /><ellipse className="a-fill" cx="39" cy="112" rx="23" ry="9" />
    <path className="a-line" d="M16 129c0 5 10 9 23 9s23-4 23-9" />
  </>
);

/** A back office window with a chart, and the phone view of the same product in front. */
const Operations = () => (
  <>
    <rect className="a-soft a-edge" x="16" y="22" width="184" height="128" rx="12" />
    <path className="a-line" d="M16 44h184" />
    <circle className="a-gold" cx="30" cy="33" r="3.5" /><circle className="a-fill" cx="42" cy="33" r="3.5" opacity=".6" /><circle className="a-fill" cx="54" cy="33" r="3.5" opacity=".35" />
    <path className="a-blue" d="M17 45h39v104H28a11 11 0 0 1-11-11z" />
    <path className="a-line" d="M26 60h20M26 74h14M26 88h18" />
    <rect className="a-fill" x="68" y="56" width="52" height="9" rx="4.5" />
    <path className="a-faint" d="M68 132h84" />
    <rect className="a-gold" x="72" y="104" width="13" height="28" rx="3" opacity=".55" /><rect className="a-gold" x="92" y="90" width="13" height="42" rx="3" opacity=".75" /><rect className="a-gold" x="112" y="78" width="13" height="54" rx="3" /><rect className="a-gold" x="132" y="97" width="13" height="35" rx="3" opacity=".65" />
    <rect className="a-card a-edge" x="164" y="66" width="60" height="98" rx="11" />
    <rect className="a-fill" x="173" y="78" width="42" height="26" rx="5" />
    <path className="a-line" d="M174 115h30M174 125h20" />
    <rect className="a-gold" x="173" y="140" width="42" height="13" rx="6.5" />
  </>
);

/** A field phone keeps its records on the device, then syncs them up. */
const Field = () => (
  <>
    <rect className="a-soft a-edge" x="34" y="14" width="84" height="152" rx="16" />
    <rect className="a-fill" x="62" y="22" width="28" height="5" rx="2.5" />
    <rect className="a-blue" x="44" y="38" width="64" height="44" rx="8" />
    <path className="a-line" d="M44 70l18-14 14 10 14-16 18 14" opacity=".55" />
    <path className="a-gold" d="M76 46c-7 0-12 5-12 12 0 8 12 17 12 17s12-9 12-17c0-7-5-12-12-12z" /><circle className="a-card" cx="76" cy="58" r="4" />
    <rect className="a-edge" x="44" y="91" width="64" height="17" rx="5" /><rect className="a-edge" x="44" y="113" width="64" height="17" rx="5" /><rect className="a-edge" x="44" y="135" width="64" height="17" rx="5" />
    <path className="a-goldline" d="M50 99l4 4 7-8M50 121l4 4 7-8" /><circle className="a-line" cx="55" cy="143.500" r="3.500" />
    <path className="a-line" d="M69 99.500h30M69 121.500h24M69 143.500h28" />
    <path className="a-line a-dash" d="M126 112c24 0 44-6 52-24" /><path className="a-goldline" d="M171 94l8-9 5 11" />
    <path className="a-soft a-edge" d="M158 76a16 16 0 0 1 1-32 22 22 0 0 1 42-3 18 18 0 0 1 3 35z" />
    <path className="a-goldline" d="M172 59l7 7 13-15" />
    <path className="a-faint" d="M152 132a28 28 0 0 1 40 0M160 141a17 17 0 0 1 24 0M144 152l56-38" /><circle className="a-fill" cx="172" cy="152" r="3.500" opacity=".5" />
  </>
);

/** A form filled in by hand, along the path, to a finished report. */
const Reports = () => (
  <>
    <g transform="rotate(-6 52 70)">
      <rect className="a-fill" x="18" y="24" width="72" height="92" rx="6" />
      <rect className="a-ink" x="28" y="36" width="10" height="10" rx="2" /><rect className="a-ink" x="28" y="56" width="10" height="10" rx="2" /><rect className="a-ink" x="28" y="76" width="10" height="10" rx="2" />
      <path className="a-ink" d="M30 41l3 3 6-8M30 61l3 3 6-8M46 42c7-3 11 3 18 0s10 2 15 0M46 62c6-3 11 2 22 0M46 82c5-3 9 2 14 0M28 102h24" />
    </g>
    <path className="a-gold" d="M86 92l26-34 11 8-26 34-13 6z" /><path className="a-card" d="M84 106l3-14 10 8z" />
    <path className="a-line a-dash" d="M60 134c10 26 56 26 68 4s16-30 24-30" />
    <circle className="a-blue a-edge" cx="61" cy="136" r="7" /><circle className="a-blue a-edge" cx="108" cy="154" r="7" />
    <rect className="a-soft a-edge" x="150" y="44" width="74" height="104" rx="10" />
    <rect className="a-blue" x="159" y="54" width="56" height="34" rx="5" /><path className="a-line" d="M160 99h44M160 110h30" />
    <rect className="a-gold" x="159" y="124" width="56" height="14" rx="7" />
    <path className="a-goldline" d="M206 14v14M199 21h14M184 24v8M180 28h8M225 30v6M222 33h6" />
  </>
);

const art: Record<string, () => ReactNode> = { orders: Orders, operations: Operations, field: Field, reports: Reports };

export function SkillArt({ id }: { id: string }) {
  const Drawing = art[id];
  return Drawing ? <svg className="skill-art" viewBox="11 10 218 160" aria-hidden="true"><Drawing /></svg> : null;
}
