"use client";
import { useState, useEffect, Fragment } from "react";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Calculator,
  ChartScatter,
  TrendingUp,
  GraduationCap,
  Columns3,
  MapPin,
  Compass,
  Heart,
  BookOpen,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Moon,
  Sun,
  SlidersHorizontal,
  Download,
  CalendarDays,
  ArrowRight,
  X,
  Database,
  Menu,
  Lightbulb,
  ArrowUpDown,
  Check,
  FileText,
} from "lucide-react";
import { Row, years, schools, domains, sites, stats, fmt } from "./data";
import { Metrics, Histogram, Trends, Simulator, colors, Tenth } from "./charts";
const titles = [
  "Tableau de bord",
  "Tendances historiques",
  "Simulateur",
  "Moyenne ↔ Classement",
  "Valeur d’un dixième",
  "Écoles et filières",
  "Comparateur",
  "Analyse des CPP",
  "Trouver mon école",
  "Favoris et vœux",
  "Méthodologie",
];
const icons = [
  LayoutDashboard,
  ChartNoAxesCombined,
  Calculator,
  ChartScatter,
  TrendingUp,
  GraduationCap,
  Columns3,
  MapPin,
  Compass,
  Heart,
  BookOpen,
];
const groups: Record<number, string> = {
  0: "Vue d’ensemble",
  2: "Mon classement",
  5: "Affectations",
  8: "Mon orientation",
  10: "Ressources",
};
const initial = { school: -1, site: "", min: 0, max: 20 };
export default function Atlas({ data }: { data: Row[] }) {
  const [page, P] = useState(0),
    [year, Y] = useState(2025),
    [dark, D] = useState(false),
    [small, S] = useState(false),
    [mobile, M] = useState(false),
    [dialog, B] = useState(""),
    [q, Q] = useState(""),
    [filter, F] = useState(initial),
    [score, V] = useState(14.5),
    [fav, A] = useState<number[]>([]),
    [compare, C] = useState([0, 1]),
    [selected, T] = useState(0),
    [domain, H] = useState(""),
    [sort, O] = useState("n"),
    [target, R] = useState(100);
  useEffect(() => {
    D(localStorage.theme === "dark");
    A(JSON.parse(localStorage.fav || "[]"));
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        Q("");
        B("Recherche");
      }
      if (e.key === "Escape") {
        B("");
        M(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const go = (p: number) => {
      P(p);
      Q("");
      B("");
      M(false);
      window.scrollTo(0, 0);
    },
    detail = (i: number) => {
      T(i);
      B("Fiche école");
    },
    toggle = (i: number) => {
      const a = fav.includes(i) ? fav.filter((x) => x !== i) : [...fav, i];
      A(a);
      localStorage.fav = JSON.stringify(a);
    };
  const promo = data.filter((x) => x.year === year),
    history = data.filter(
      (r) =>
        (filter.school === -1 || r.school === filter.school) &&
        (!filter.site || r.site === filter.site) &&
        r.score >= filter.min &&
        r.score <= filter.max,
    ),
    rows = history.filter((x) => x.year === year),
    filtered = JSON.stringify(filter) !== JSON.stringify(initial),
    s = stats(rows);
  const list = schools
    .map((name, i) => ({
      name,
      i,
      ...stats(rows.filter((x) => x.school === i)),
    }))
    .filter((a) => a.n)
    .sort((a, b) => b.n - a.n);
  const group =
      groups[
        Math.max(
          ...Object.keys(groups)
            .map(Number)
            .filter((i) => i <= page),
        )
      ],
    match = (t: string) => t.toLowerCase().includes(q.trim().toLowerCase());
  const csv = () => {
    const text = [
      "École;Effectif;Moyenne;Médiane;Écart-type;Rang moyen",
      ...list
        .filter((x) => page !== 9 || fav.includes(x.i))
        .map((x) =>
          [
            x.name,
            x.n,
            fmt(x.mean),
            fmt(x.median),
            fmt(x.sd),
            fmt(x.rank),
          ].join(";"),
        ),
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }),
    );
    a.download = `atlas-demo-${year}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    B("");
  };
  const sim = (
    <Simulator
      rows={promo}
      score={score}
      set={V}
      open={() => go(2)}
      full={page === 2 || page === 4}
    />
  );
  const star = (i: number) => (
    <button aria-label="Favori" onClick={() => toggle(i)}>
      <Heart
        size={18}
        color={fav.includes(i) ? "#ef5475" : "currentColor"}
        fill={fav.includes(i) ? "#ef5475" : "none"}
      />
    </button>
  );
  const table = (items: typeof list) => (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {[
              "École",
              "Effectif",
              "Moyenne",
              "Médiane",
              "Écart-type",
              "Rang moyen",
            ].map((t, i) => (
              <th key={t}>
                <button
                  onClick={() =>
                    O(["name", "n", "mean", "median", "sd", "rank"][i])
                  }
                >
                  {t}
                  <ArrowUpDown size={12} />
                </button>
              </th>
            ))}
            <th />
          </tr>
        </thead>
        <tbody>
          {items
            .sort((a, b) =>
              sort === "name"
                ? a.name.localeCompare(b.name)
                : sort === "rank"
                  ? a.rank - b.rank
                  : b[sort as "n"] - a[sort as "n"],
            )
            .map((a) => (
              <tr key={a.i}>
                <td>
                  <button onClick={() => detail(a.i)}>{a.name}</button>
                </td>
                <td>{a.n}</td>
                <td>{fmt(a.mean)}</td>
                <td>{fmt(a.median)}</td>
                <td>{fmt(a.sd)}</td>
                <td>{fmt(a.rank, 0)}</td>
                <td>{star(a.i)}</td>
              </tr>
            ))}
        </tbody>
      </table>
      {!items.length && (
        <p>
          Aucune école dans cette sélection.{" "}
          <button className="link" onClick={() => go(5)}>
            Explorer les écoles
          </button>
        </p>
      )}
    </div>
  );
  const school = list.find((x) => x.i === selected);
  return (
    <div
      className={`app ${dark ? "night" : ""} ${small ? "compact" : ""} ${mobile ? "mobile" : ""}`}
    >
      {mobile && <div className="veil" onClick={() => M(false)} />}
      <aside>
        <button className="brand" onClick={() => go(0)}>
          <svg viewBox="0 0 39 34" width="37">
            <path fill="#4849ef" d="M0 32 17 2Q19 -1 21 2L26 11 14 32H0Z" />
            <path fill="#8586ff" d="M18 32 28 15 38 32H27L24 26 21 32Z" />
            <path fill="white" opacity=".9" d="M7 32 19 12 21 16 12 32Z" />
          </svg>
          <span>
            INP <b>Atlas</b>
          </span>
        </button>
        <nav>
          {titles.map((t, i) => {
            const Icon = icons[i];
            return (
              <Fragment key={t}>
                {groups[i] && <h4>{groups[i]}</h4>}
                <button
                  title={t}
                  className={page === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon size={18} />
                  <span>{t}</span>
                  {i === 9 && !!fav.length && <small>{fav.length}</small>}
                </button>
              </Fragment>
            );
          })}
        </nav>
        <button
          className="demo"
          onClick={() => go(10)}
          title="Données de démonstration"
        >
          <Database size={17} />
          <span>Données de démo</span>
          <ChevronRight size={14} />
        </button>
      </aside>
      <div className="main">
        <header>
          <button
            aria-label="Réduire la navigation"
            className="desktop"
            onClick={() => S(!small)}
          >
            <PanelLeft size={19} />
          </button>
          <button aria-label="Menu" className="hamb" onClick={() => M(true)}>
            <Menu />
          </button>
          <span className="crumb">
            {group}
            <ChevronRight size={14} />
          </span>
          <b>{titles[page]}</b>
          <button
            className="search"
            onClick={() => {
              Q("");
              B("Recherche");
            }}
          >
            <Search size={16} />
            <span>Rechercher...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            aria-label="Changer le thème"
            onClick={() => {
              localStorage.theme = dark ? "light" : "dark";
              D(!dark);
            }}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="avatar" title="Mes favoris" onClick={() => go(9)}>
            <Heart size={18} />
          </button>
        </header>
        <main>
          <div className="heading between">
            <div>
              <h1>{titles[page]}</h1>
              <p>
                {page === 0
                  ? "Vue d’ensemble des affectations de la Prépa des INP"
                  : `Prépa des INP · Données de démonstration`}
              </p>
            </div>
            <div className="actions row">
              {page !== 10 && (
                <>
                  <label className="select year">
                    <CalendarDays size={16} />
                    <select
                      aria-label="Promotion"
                      value={year}
                      onChange={(e) => Y(+e.target.value)}
                    >
                      {years
                        .slice()
                        .reverse()
                        .map((y) => (
                          <option key={y} value={y}>
                            Promo {y}
                          </option>
                        ))}
                    </select>
                    <ChevronDown size={15} />
                  </label>
                  {![2, 4].includes(page) && (
                    <button
                      className={"btn " + (filtered ? "chosen" : "")}
                      onClick={() => B("Filtres")}
                    >
                      <SlidersHorizontal size={16} />
                      Filtres{filtered ? " •" : ""}
                    </button>
                  )}
                  <button className="btn primary" onClick={() => B("Exporter")}>
                    <Download size={16} />
                    Exporter
                  </button>
                </>
              )}
            </div>
          </div>
          {filtered && ![2, 4, 10].includes(page) && (
            <button className="link reset" onClick={() => F(initial)}>
              Réinitialiser les filtres <X size={14} />
            </button>
          )}
          {page === 10 ? (
            <section className="panel prose">
              <h2>Données de démonstration</h2>
              <p>
                Ce prototype utilise uniquement des promotions fictives générées
                de façon déterministe. Aucune observation personnelle, aucun
                résultat officiel. Les associations entre écoles et domaines
                sont illustratives, pas un catalogue de filières vérifié.
              </p>
              <h3>Calculs</h3>
              <p>
                Le classement est obtenu par tri décroissant des moyennes. Le
                simulateur compte les notes strictement supérieures et ajoute
                une place, dans la limite de l’effectif total. Il utilise
                toujours la promotion complète. Il ne mesure pas une probabilité
                d’admission.
              </p>
              <p>
                Les quartiles sont interpolés linéairement et l’écart-type est
                calculé sur la population sélectionnée. Les variations comparent
                deux années consécutives à filtres identiques. Les mini-courbes
                couvrent 2021 à 2025.
              </p>
              <h3>Couverture de l’exemple</h3>
              {years.map((y) => (
                <div key={y} className="line between">
                  Promotion {y}
                  <b>
                    {data.filter((r) => r.year === y).length} couples
                    moyenne–rang
                  </b>
                </div>
              ))}
              <p>
                Source réelle, taux de participation et incertitudes : non
                disponibles. Les favoris restent dans votre navigateur.
              </p>
            </section>
          ) : page === 4 ? (
            <Tenth
              rows={promo}
              choose={(n) => {
                V(n);
                go(2);
              }}
            />
          ) : page === 2 ? (
            <div className="split reverse">
              {sim}
              <section className="panel">
                <h2>Quelle moyenne pour mon objectif ?</h2>
                <label>
                  Rang visé
                  <input
                    type="number"
                    min={1}
                    max={promo.length}
                    value={target || ""}
                    onChange={(e) => R(+e.target.value)}
                  />
                </label>
                <h3>{fmt(promo[target - 1]?.score)} / 20</h3>
                <button
                  className="btn"
                  disabled={!promo[target - 1]}
                  onClick={() => V(promo[target - 1].score)}
                >
                  Utiliser cette moyenne
                </button>
              </section>
            </div>
          ) : !rows.length ? (
            <section className="panel">
              Aucun résultat pour ces filtres.
            </section>
          ) : (
            <>
              {page === 0 && (
                <>
                  <Metrics rows={rows} history={history} year={year} />
                  <div className="split">
                    <Histogram rows={rows} />
                    {sim}
                  </div>
                </>
              )}
              {(page === 0 || page === 1) && (
                <>
                  <div className="split lower">
                    <Trends data={history} />
                    <section className="panel">
                      <div className="between">
                        <h2>Écoles les plus intégrées</h2>
                        <button className="link" onClick={() => go(5)}>
                          Voir tout <ArrowRight size={15} />
                        </button>
                      </div>
                      {list.slice(0, 5).map((x, i) => (
                        <button
                          className="school"
                          key={x.i}
                          onClick={() => detail(x.i)}
                        >
                          <span>{x.name.split(" – ")[1]}</span>
                          <div>
                            <div
                              style={{
                                width: (100 * x.n) / list[0].n + "%",
                                background: colors[i % 4],
                              }}
                            />
                          </div>
                          <b>{x.n}</b>
                        </button>
                      ))}
                    </section>
                  </div>
                  <section className="panel">
                    <h2>
                      <Lightbulb size={19} />
                      Ce que révèlent les données
                    </h2>
                    <p>
                      La moitié centrale des moyennes se situe entre {fmt(s.q1)}{" "}
                      et {fmt(s.q3)} sur 20. {list[0].name} représente{" "}
                      {fmt((100 * list[0].n) / s.n, 1)} % des affectations
                      sélectionnées.
                    </p>
                  </section>
                </>
              )}
              {page === 3 && (
                <section className="panel">
                  <h2>Rang national selon la moyenne</h2>
                  <p>De 6 à 20 / 20 · meilleur rang en haut</p>
                  <div className="plot scatter">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="gridline"
                        style={{ top: i * 25 + "%" }}
                      >
                        <span>
                          {Math.max(1, Math.round((promo.length * i) / 4))}
                        </span>
                      </div>
                    ))}
                    {rows.map((r) => (
                      <button
                        key={r.rank}
                        className="dot"
                        title={`${fmt(r.score)} / 20 · Rang ${r.rank}`}
                        onClick={() => {
                          V(r.score);
                          go(2);
                        }}
                        style={{
                          left: ((r.score - 6) / 14) * 100 + "%",
                          top: (r.rank / promo.length) * 100 + "%",
                        }}
                      />
                    ))}
                    {[6, 8, 10, 12, 14, 16, 18, 20].map((x, i) => (
                      <span
                        className="tick"
                        key={i}
                        style={{ left: (i / 7) * 100 + "%" }}
                      >
                        {x}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              {[5, 6, 8, 9].includes(page) && (
                <section className="panel">
                  <h2>
                    {page === 8
                      ? "Quel domaine vous intéresse ?"
                      : page === 6
                        ? "Sélectionnez jusqu’à quatre écoles"
                        : titles[page]}
                  </h2>
                  {page === 5 && (
                    <input
                      placeholder="Rechercher une école ou un domaine"
                      value={q}
                      onChange={(e) => Q(e.target.value)}
                    />
                  )}
                  {page === 6 && (
                    <div className="choices">
                      {list.map((x) => (
                        <button
                          key={x.i}
                          disabled={
                            !compare.includes(x.i) && compare.length >= 4
                          }
                          className={
                            "btn " + (compare.includes(x.i) ? "chosen" : "")
                          }
                          onClick={() =>
                            C(
                              compare.includes(x.i)
                                ? compare.filter((i) => i !== x.i)
                                : [...compare, x.i],
                            )
                          }
                        >
                          {compare.includes(x.i) && <Check size={14} />}
                          {x.name.split(" – ")[1]}
                        </button>
                      ))}
                    </div>
                  )}
                  {page === 8 && (
                    <select value={domain} onChange={(e) => H(e.target.value)}>
                      <option value="">Tous les domaines</option>
                      {Array.from(
                        new Set(domains.flatMap((t) => t.split(" / "))),
                      ).map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  )}
                  {table(
                    list.filter((x) =>
                      page === 6
                        ? compare.includes(x.i)
                        : page === 9
                          ? fav.includes(x.i)
                          : page === 8
                            ? domains[x.i].includes(domain)
                            : match(x.name + " " + domains[x.i]),
                    ),
                  )}
                  <p>
                    Profils fictifs d’affectation, sans indication de
                    sélectivité. Cliquez sur une école pour explorer ses
                    domaines.
                  </p>
                </section>
              )}
              {page === 7 && (
                <section className="panel">
                  <h2>Répartition par CPP d’origine</h2>
                  {sites.map((site) => {
                    const a = stats(rows.filter((x) => x.site === site));
                    return (
                      a.n > 0 && (
                        <button
                          key={site}
                          className="line between"
                          onClick={() => {
                            F({ ...filter, site });
                            go(0);
                          }}
                        >
                          {site}
                          <span>
                            {a.n} élèves · {fmt(a.mean)} / 20
                          </span>
                          <ChevronRight size={16} />
                        </button>
                      )
                    );
                  })}
                </section>
              )}
            </>
          )}
          <footer>
            Données de démonstration ·{" "}
            <button onClick={() => go(10)}>Méthodologie</button>
          </footer>
        </main>
      </div>
      {dialog && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) B("");
          }}
        >
          <section role="dialog" aria-modal="true" className="panel modal">
            <div className="between">
              <h2>{dialog}</h2>
              <button aria-label="Fermer" onClick={() => B("")}>
                <X size={19} />
              </button>
            </div>
            {dialog === "Filtres" && (
              <>
                <label>
                  École
                  <select
                    value={filter.school}
                    onChange={(e) => F({ ...filter, school: +e.target.value })}
                  >
                    <option value="-1">Toutes les écoles</option>
                    {schools.map((t, i) => (
                      <option key={t} value={i}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  CPP d’origine
                  <select
                    value={filter.site}
                    onChange={(e) => F({ ...filter, site: e.target.value })}
                  >
                    <option value="">Tous les sites</option>
                    {sites.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <div className="row">
                  {(["min", "max"] as const).map((k) => (
                    <label key={k}>
                      Moyenne {k}.
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step="0.1"
                        value={filter[k]}
                        onChange={(e) => F({ ...filter, [k]: +e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <div className="between">
                  <button onClick={() => F(initial)}>Réinitialiser</button>
                  <button className="btn primary" onClick={() => B("")}>
                    Voir les résultats ({s.n})
                  </button>
                </div>
              </>
            )}
            {dialog === "Exporter" && (
              <>
                <button className="line" onClick={csv}>
                  <Download size={18} />
                  Agrégats par école · CSV
                </button>
                <button
                  className="line"
                  onClick={() => {
                    B("");
                    setTimeout(() => window.print(), 150);
                  }}
                >
                  <FileText size={18} />
                  Imprimer cette vue / PDF
                </button>
                <a className="line link" download href="/inp-atlas.zip">
                  <Download size={18} />
                  Projet source et guide · ZIP
                </a>
              </>
            )}
            {dialog === "Recherche" && (
              <>
                <input
                  autoFocus
                  placeholder="École, analyse, simulateur…"
                  value={q}
                  onChange={(e) => Q(e.target.value)}
                />
                {titles.map(
                  (t, i) =>
                    match(t) && (
                      <button key={t} className="line" onClick={() => go(i)}>
                        {t}
                      </button>
                    ),
                )}
                {schools.map(
                  (t, i) =>
                    match(t) && (
                      <button
                        className="line"
                        key={t}
                        onClick={() => detail(i)}
                      >
                        {t}
                      </button>
                    ),
                )}
                {![...titles, ...schools].some(match) && <p>Aucun résultat.</p>}
              </>
            )}
            {dialog === "Fiche école" && (
              <>
                <div className="between">
                  <h3>{schools[selected]}</h3>
                  {star(selected)}
                </div>
                <p>Domaines illustratifs · {domains[selected]}</p>
                {school ? (
                  <>
                    <p>
                      {school.n} élèves · Médiane {fmt(school.median)} / 20 ·
                      Rang moyen {fmt(school.rank, 0)}
                    </p>
                    <Histogram
                      rows={rows.filter((x) => x.school === selected)}
                    />
                  </>
                ) : (
                  <p>Pas de données pour ces filtres.</p>
                )}
                <button
                  className="btn primary"
                  onClick={() => {
                    C(
                      [
                        selected,
                        ...compare.filter((i) => i !== selected),
                      ].slice(0, 4),
                    );
                    F(initial);
                    go(6);
                  }}
                >
                  Comparer
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
