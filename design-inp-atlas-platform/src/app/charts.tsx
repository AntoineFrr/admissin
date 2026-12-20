import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Crosshair,
  Info,
  TrendingUp,
  Users,
  ChartNoAxesColumn,
  GraduationCap,
  ChartSpline,
} from "lucide-react";
import { Row, stats, fmt, years, schools } from "./data";
export const colors = ["#5159ef", "#0bb69e", "#ff913c", "#9361f5"];
export function Metrics({
  rows,
  history,
  year,
}: {
  rows: Row[];
  history: Row[];
  year: number;
}) {
  const vals = (r: Row[]) => {
    const s = stats(r);
    return [s.n, s.mean, s.median, s.sd];
  };
  const now = vals(rows),
    prev = vals(history.filter((r) => r.year === year - 1));
  return (
    <div className="metrics">
      {["Élèves classés", "Moyenne générale", "Médiane", "Écart-type"].map(
        (label, i) => {
          const Icon = [Users, ChartSpline, ChartNoAxesColumn, TrendingUp][i],
            c = colors[i],
            delta = now[i] - prev[i];
          const a = years
            .map((y) => vals(history.filter((r) => r.year === y))[i])
            .filter(Number.isFinite);
          const min = Math.min(...a),
            max = Math.max(...a);
          const pts = a
            .map(
              (v, k) =>
                `${(k * 100) / (a.length - 1 || 1)},${34 - (30 * (v - min)) / (max - min || 1)}`,
            )
            .join(" ");
          return (
            <section className="metric" key={label}>
              <div className="row">
                <span
                  className="tile"
                  style={{ color: c, background: c + "17" }}
                >
                  <Icon size={18} />
                </span>
                {label}
              </div>
              <div className="value">
                {fmt(now[i], i === 0 ? 0 : 2)}
                {(i === 1 || i === 2) && <small> / 20</small>}
              </div>
              <div className="delta">
                {prev[0] ? (
                  <>
                    <b className={delta < 0 ? "neg" : ""}>
                      {delta > 0 ? "↗ +" : delta < 0 ? "↘ " : "="}
                      {delta !== 0 && fmt(delta, i === 0 ? 0 : 2)}
                      {i === 1 || i === 2 ? " pt" : ""}
                    </b>{" "}
                    vs {year - 1}
                  </>
                ) : (
                  "Année de référence"
                )}
              </div>
              <svg
                className="spark"
                viewBox="0 0 100 42"
                preserveAspectRatio="none"
              >
                <title>Évolution annuelle, 2021–2025</title>
                <defs>
                  <linearGradient id={"g" + i} x2="0" y2="1">
                    <stop stopColor={c} stopOpacity=".26" />
                    <stop offset="1" stopColor={c} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon
                  points={"0,42 " + pts + " 100,42"}
                  fill={`url(#g${i})`}
                />
                <polyline
                  points={pts}
                  stroke={c}
                  fill="none"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </section>
          );
        },
      )}
    </div>
  );
}
export function Histogram({ rows }: { rows: Row[] }) {
  const [rank, set] = useState(false);
  const start = rank ? 0 : 6,
    step = rank ? 25 : 0.5;
  const bins = Array.from(
    { length: 28 },
    (_, i) =>
      rows.filter(
        (r) => Math.floor(((rank ? r.rank - 1 : r.score) - start) / step) === i,
      ).length,
  );
  const max = Math.max(4, Math.ceil(Math.max(...bins) / 20) * 20),
    mean = rank ? stats(rows).rank : stats(rows).mean;
  return (
    <section className="hist panel">
      <div className="between">
        <h2>
          Distribution des {rank ? "classements" : "moyennes"}{" "}
          <span title="Nombre d’élèves par intervalle. Survolez ou touchez une barre pour lire son effectif.">
            <Info size={15} />
          </span>
        </h2>
        <label className="select">
          <select
            aria-label="Variable"
            value={+rank}
            onChange={(e) => set(!!+e.target.value)}
          >
            <option value="0">Moyenne</option>
            <option value="1">Classement</option>
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="legend">
        <i /> Nombre d’élèves <em /> Moyenne : {fmt(mean, rank ? 0 : 2)}
      </div>
      <div className="plot">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="gridline" style={{ bottom: i * 25 + "%" }}>
            <span>{(max * i) / 4}</span>
          </div>
        ))}
        {bins.map((n, i) => (
          <button
            key={i}
            style={{ height: Math.max(0.5, (n / max) * 100) + "%" }}
            className="bar"
          >
            <span
              className="tip"
              style={{
                left: i < 4 ? 0 : i > 23 ? "auto" : "50%",
                right: i > 23 ? 0 : "auto",
                transform: i < 4 || i > 23 ? "none" : "translateX(-50%)",
              }}
            >
              {fmt(start + i * step + (rank ? 1 : 0), rank ? 0 : 1)} –{" "}
              {fmt(start + (i + 1) * step, rank ? 0 : 1)}
              <br />
              {n} élèves
            </span>
          </button>
        ))}
        <div
          className="marker"
          style={{ left: ((mean - start) / (28 * step)) * 100 + "%" }}
        />
        {Array.from({ length: 8 }, (_, i) => (
          <span className="tick" key={i} style={{ left: (i / 7) * 100 + "%" }}>
            {start + i * step * 4}
          </span>
        ))}
      </div>
      <div className="axis">
        {rank ? "Classement national" : "Moyenne / 20"}
      </div>
    </section>
  );
}
export function Simulator({
  rows,
  score,
  set,
  open,
  full = false,
}: {
  rows: Row[];
  score: number;
  set: (v: number) => void;
  open: () => void;
  full?: boolean;
}) {
  const estimate = (s: number) =>
    Math.min(rows.length, 1 + rows.filter((r) => r.score > s).length);
  const rank = estimate(score);
  return (
    <>
      <div className="sim">
        <svg className="waves" viewBox="0 0 380 360" preserveAspectRatio="none">
          {Array.from({ length: 36 }, (_, i) => (
            <path
              key={i}
              d={`M ${130 + i * 6} -10 C ${410 + i * 5} 115 ${168 + i * 3} 195 ${300 + i * 5} 260 S 260 ${360 + i * 5} 170 ${410 + i * 5}`}
              stroke="white"
              opacity=".16"
              fill="none"
              strokeWidth=".8"
            />
          ))}
        </svg>
        <div className="row">
          <Crosshair size={23} />
          <h2>Simulateur de classement</h2>
        </div>
        <p>Où est-ce que je me situe ?</p>
        <div className="between">
          <b>Ma moyenne</b>
          <output>
            {fmt(score)} <small>/ 20</small>
          </output>
        </div>
        <input
          aria-label="Ma moyenne"
          type="range"
          min="6"
          max="20"
          step="0.01"
          value={score}
          onChange={(e) => set(+e.target.value)}
          style={{
            background: `linear-gradient(90deg,white ${((score - 6) / 14) * 100}%,#ffffff40 0)`,
          }}
        />
        <div className="between ends">
          <span>6</span>
          <span>20</span>
        </div>
        <div className="between result">
          <span>Classement estimé</span>
          <strong>
            {rank}
            <sup>e</sup> <small>/ {rows.length}</small>
          </strong>
        </div>
        {!full && (
          <button onClick={open}>
            Ouvrir le simulateur <ArrowRight size={17} />
          </button>
        )}
      </div>
      {full && (
        <section className="panel">
          <h2>Et si je progressais ?</h2>
          <p>
            Position dans la promotion fictive, sans garantie d’admission. Les
            rangs extrêmes sont plafonnés.
          </p>
          {[0.01, 0.05, 0.1, 0.2, 0.3, 0.5, 1]
            .filter((x) => x + score <= 20)
            .map((x) => (
              <div className="line between" key={x}>
                + {fmt(x)} pt · {fmt(score + x)} / 20{" "}
                <b>{rank - estimate(score + x)} places gagnées</b>
              </div>
            ))}
          <h3>Affectations à ± 10 places</h3>
          {Array.from(
            new Set(
              rows
                .filter((x) => Math.abs(x.rank - rank) <= 10)
                .map((x) => schools[x.school]),
            ),
          ).join(" · ")}
        </section>
      )}
    </>
  );
}
export function Trends({ data }: { data: Row[] }) {
  const [mode, set] = useState(0);
  const series = years.map((y) => stats(data.filter((r) => r.year === y)));
  const values = series.map((s) => (mode ? s.sd : s.mean));
  const lo =
      Math.floor(Math.min(...values.filter(Number.isFinite)) * 2) / 2 - 0.25,
    hi = Math.ceil(Math.max(...values.filter(Number.isFinite)) * 2) / 2 + 0.25;
  const y = (n: number) => 100 - ((n - lo) / (hi - lo)) * 100;
  return (
    <section className="panel">
      <div className="between">
        <h2>Évolution par promotion</h2>
        <label className="select">
          <select
            aria-label="Indicateur"
            onChange={(e) => set(+e.target.value)}
          >
            <option value="0">Moyenne</option>
            <option value="1">Écart-type</option>
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="plot trends">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="gridline" style={{ bottom: i * 25 + "%" }}>
            <span>{fmt(lo + ((hi - lo) * i) / 4, 2)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="trend" x2="0" y2="1">
              <stop stopColor="#5159ef" stopOpacity=".24" />
              <stop offset="1" stopColor="#5159ef" stopOpacity="0" />
            </linearGradient>
          </defs>
          {values.map(
            (v, i) =>
              i > 0 &&
              Number.isFinite(v + values[i - 1]) && (
                <g key={i}>
                  <polygon
                    fill="url(#trend)"
                    points={`${i * 25 - 25},100 ${i * 25 - 25},${y(values[i - 1])} ${i * 25},${y(v)} ${i * 25},100`}
                  />
                  <line
                    x1={i * 25 - 25}
                    x2={i * 25}
                    y1={y(values[i - 1])}
                    y2={y(v)}
                    stroke="#5159ef"
                    strokeWidth="3"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ),
          )}
        </svg>
        {values.map((v, i) => (
          <div key={i}>
            <span className="tick" style={{ left: i * 25 + "%" }}>
              {years[i]}
            </span>
            {Number.isFinite(v) && (
              <button
                className="dot"
                style={{ left: i * 25 + "%", top: y(v) + "%" }}
              >
                <span className="tip">{fmt(v)}</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
export function Tenth({
  rows,
  choose,
}: {
  rows: Row[];
  choose: (n: number) => void;
}) {
  const [step, set] = useState(0.1);
  const rank = (n: number) =>
    Math.min(rows.length, rows.filter((r) => r.score > n).length + 1);
  const points = Array.from({ length: 21 }, (_, i) => {
    const score = 8 + i / 2;
    return { score, gain: rank(score) - rank(+(score + step).toFixed(2)) };
  });
  const peak = points.reduce((a, b) => (a.gain >= b.gain ? a : b));
  return (
    <section className="panel">
      <h2>Combien de places pour + {fmt(step)} point ?</h2>
      <div className="choices">
        {[0.01, 0.05, 0.1, 0.2, 0.5, 1].map((n) => (
          <button
            key={n}
            className={"btn " + (n === step ? "chosen" : "")}
            onClick={() => set(n)}
          >
            + {fmt(n)}
          </button>
        ))}
      </div>
      <p>
        Sur les moyennes testées, le gain maximal est de {peak.gain} places à
        partir de {fmt(peak.score)} / 20. Sélectionnez une barre pour ouvrir le
        simulateur.
      </p>
      {points.map(({ score, gain }) => (
        <button className="school" key={score} onClick={() => choose(score)}>
          <span>{fmt(score)} / 20</span>
          <div>
            <div
              style={{
                width: (100 * gain) / (peak.gain || 1) + "%",
                background: gain === peak.gain ? colors[1] : colors[0],
              }}
            />
          </div>
          <b>{gain}</b>
        </button>
      ))}
    </section>
  );
}
