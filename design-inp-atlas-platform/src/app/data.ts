export const schools = [
  "Grenoble INP – Ensimag",
  "Toulouse INP – ENSEEIHT",
  "Grenoble INP – Phelma",
  "Bordeaux INP – ENSEIRB-MATMECA",
  "Grenoble INP – Ense³",
  "Toulouse INP – ENSIACET",
  "Lorraine INP – ENSEM",
  "Grenoble INP – Génie industriel",
  "Bordeaux INP – ENSC",
  "Lorraine INP – ENSIC",
];
export const domains = [
  "Informatique / Mathématiques",
  "Informatique / Énergie",
  "Physique / Électronique",
  "Informatique / Mécanique",
  "Énergie / Environnement",
  "Chimie / Matériaux",
  "Énergie / Mécanique",
  "Industrie / Management",
  "Cognitique / Informatique",
  "Chimie / Industrie",
];
export const sites = [
  "Grenoble",
  "Toulouse",
  "Bordeaux",
  "Nancy",
  "Valence",
  "La Réunion",
];
export const years = [2021, 2022, 2023, 2024, 2025];
export type Row = {
  year: number;
  rank: number;
  score: number;
  school: number;
  site: string;
};
export function demo() {
  let seed = 61;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return years.flatMap((year, j) => {
    const size = [512, 549, 583, 605, 648][j];
    return Array.from({ length: size }, () => {
      const z = Array.from({ length: 9 }, rand).reduce((a, b) => a + b) - 4.5;
      return Math.max(
        7,
        Math.min(
          19.99,
          +([12.84, 13.19, 13.05, 13.39, 13.62][j] + z * 1.98).toFixed(2),
        ),
      );
    })
      .sort((a, b) => b - a)
      .map((score, i) => ({
        score,
        year,
        rank: i + 1,
        school: Math.min(
          9,
          Math.floor(10 * Math.pow(rand(), 1.9 - (i / size) * 1.35)),
        ),
        site: sites[Math.floor(rand() * 6)],
      }));
  });
}
export const fmt = (x: number, d = 2) =>
  Number.isFinite(x)
    ? x.toLocaleString("fr-FR", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
      })
    : "—";
export function stats(rows: Row[]) {
  const a = rows.map((r) => r.score).sort((a, b) => a - b),
    n = a.length,
    mean = a.reduce((x, y) => x + y, 0) / n,
    q = (p: number) => {
      const i = p * (n - 1),
        f = Math.floor(i);
      return a[f] + (i - f) * ((a[f + 1] ?? a[f]) - a[f]);
    };
  return {
    n,
    mean,
    median: q(0.5),
    q1: q(0.25),
    q3: q(0.75),
    sd: Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / n),
    rank: rows.reduce((s, x) => s + x.rank, 0) / n,
  };
}
