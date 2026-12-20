import fs from 'node:fs';
const source = fs.readFileSync(new URL('../src/data.ts', import.meta.url), 'utf8');
const match = source.match(/export const records: AffectationRecord\[\] = (\[.*\]);\nexport const quality/s);
if (!match) throw new Error('Could not locate serialized records in src/data.ts');
const rows = JSON.parse(match[1]);
const allowed = new Set(['id','year','school','institute','cpp','score','sensitivityScore','rank','status','sourceRows']);
for (const [i,row] of rows.entries()) {
  const unknown = Object.keys(row).filter(key => !allowed.has(key));
  if (unknown.length) throw new Error(`Unexpected fields at record ${i}: ${unknown.join(', ')}`);
  for (const field of ['score','sensitivityScore','rank']) if (row[field] !== null && !Number.isFinite(row[field])) throw new Error(`Non-finite ${field} at record ${i}`);
}
const years = [...new Set(rows.map(row=>row.year))].sort();
console.table(years.map(year=>{const group=rows.filter(row=>row.year===year);return {year,rows:group.length,primaryScores:group.filter(row=>row.score!==null).length,approximateOnly:group.filter(row=>row.score===null&&row.sensitivityScore!==null).length,ranks:group.filter(row=>row.rank!==null).length,paired:group.filter(row=>row.score!==null&&row.rank!==null).length};}));
console.log(`Validated ${rows.length} records; schema allowlist passed; no person/contact fields present.`);
