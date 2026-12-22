import type { Dict } from "@/content/types";

/**
 * Hero illustration: a sample orders-and-stock screen (light, like a real product screen) with a
 * restaurant-ordering phone in front of it and a small "new order" notice. Built in HTML/CSS so it is
 * sharp at any size, translated, and mirrors in right-to-left. The numbers and records are samples
 * from our own demos (labelled "sample screen"), not client data.
 */
const KPI_VALUES = ["128", "6", "3"] as const;

export default function HeroMockup({ m }: { m: Dict["look"]["mock"] }) {
  return (
    <div className="mk" role="img" aria-label={m.label}>
      <div className="mk-glow" />
      <div className="mk-win">
        <div className="mk-screen">
          <div className="mk-bar">
            <span className="mk-dots"><i /><i /><i /></span>
            <span className="mk-title">{m.app}</span>
            <span className="mk-tag">{m.sample}</span>
          </div>
          <div className="mk-body">
            <div className="mk-side">
              <span className="mk-logo" />
              <i className="on" /><i /><i /><i /><i />
            </div>
            <div className="mk-main">
              <div className="mk-kpis">
                {m.kpis.map((k, i) => (
                  <div className={`mk-kpi k${i}`} key={k}>
                    <span className="l">{k}</span>
                    <span className="v num">{KPI_VALUES[i]}</span>
                    <span className="bar"><span /></span>
                  </div>
                ))}
              </div>
              <div className="mk-grid">
                <div className="mk-chart">
                  <span className="l">{m.chart}</span>
                  <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="mk-svg">
                    <defs>
                      <linearGradient id="mkLine" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#21d4fd" /></linearGradient>
                      <linearGradient id="mkArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c5cff" stopOpacity="0.28" /><stop offset="1" stopColor="#21d4fd" stopOpacity="0" /></linearGradient>
                    </defs>
                    <path d="M0 96 C 30 90, 45 70, 75 74 S 120 92, 150 64 S 200 30, 225 44 S 270 22, 300 14 L300 120 L0 120 Z" fill="url(#mkArea)" />
                    <path className="mk-line" pathLength={1} d="M0 96 C 30 90, 45 70, 75 74 S 120 92, 150 64 S 200 30, 225 44 S 270 22, 300 14" fill="none" stroke="url(#mkLine)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="mk-axis"><i /><i /><i /><i /><i /><i /><i /></span>
                </div>
                <ul className="mk-list">
                  {m.rows.map((r, i) => (
                    <li key={r}>
                      <span className={`ic c${i}`} />
                      <span className="t">{r}</span>
                      <span className={`st s${i}`}>{m.status[i]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mk-phone">
        <div className="mk-ph">
          <span className="mk-notch" />
          <div className="mk-ph-head"><span>{m.table}</span><span className="badge num">2</span></div>
          {m.items.map((it, i) => (
            <div className="mk-item" key={it}>
              <span className={`pic p${i}`} />
              <span className="t">{it}</span>
              <span className="add">+</span>
            </div>
          ))}
          <span className="mk-send">{m.send}</span>
        </div>
      </div>
      <div className="mk-toast"><span className="ok">✓</span><span>{m.toast}</span></div>
    </div>
  );
}
