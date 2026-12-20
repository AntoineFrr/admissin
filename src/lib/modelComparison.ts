import type { AffectationRecord } from '../data';
import { pairedRecords } from './stats';

type Pair = { score: number; rank: number };
type Kind = 'linéaire' | 'polynomiale' | 'robuste' | 'isotone' | 'LOESS';
export interface ModelResult { name: Kind; mae: number; rmse: number; folds: number; }

const median = (a: number[]) => { const s=[...a].sort((x,y)=>x-y); return s.length ? s[Math.floor((s.length-1)/2)] : 0; };
function linear(data: Pair[], x: number[]) {
  const mx=data.reduce((a,p)=>a+p.score,0)/data.length, my=data.reduce((a,p)=>a+p.rank,0)/data.length;
  const d=data.reduce((a,p)=>a+(p.score-mx)**2,0), b=d ? data.reduce((a,p)=>a+(p.score-mx)*(p.rank-my),0)/d : 0;
  return x.map(v=>my+b*(v-mx));
}
function poly(data: Pair[], x: number[]) {
  const mean=data.reduce((a,p)=>a+p.score,0)/data.length;
  const z=data.map(p=>({x:p.score-mean,y:p.rank}));
  let a=0,b=0,c=0;
  // 3x3 normal equations, Gaussian elimination.
  const m=[[z.reduce((s,p)=>s+p.x**4,0),z.reduce((s,p)=>s+p.x**3,0),z.reduce((s,p)=>s+p.x**2,0),z.reduce((s,p)=>s+p.x**2*p.y,0)],[z.reduce((s,p)=>s+p.x**3,0),z.reduce((s,p)=>s+p.x**2,0),z.reduce((s,p)=>s+p.x,0),z.reduce((s,p)=>s+p.x*p.y,0)],[z.reduce((s)=>s+1,0),z.reduce((s,p)=>s+p.x,0),z.length,z.reduce((s,p)=>s+p.y,0)]];
  for(let i=0;i<3;i++){ let pivot=m[i][i]; if(Math.abs(pivot)<1e-9) return linear(data,x); for(let j=i;j<4;j++)m[i][j]/=pivot; for(let k=0;k<3;k++)if(k!==i){const f=m[k][i];for(let j=i;j<4;j++)m[k][j]-=f*m[i][j];} }
  [a,b,c]=[m[0][3],m[1][3],m[2][3]]; return x.map(v=>a*(v-mean)**2+b*(v-mean)+c);
}
function robust(data: Pair[], x: number[]) {
  const slopes:number[]=[]; for(let i=0;i<data.length;i++)for(let j=i+1;j<data.length;j++){const dx=data[j].score-data[i].score;if(dx)slopes.push((data[j].rank-data[i].rank)/dx);}
  const b=median(slopes), a=median(data.map(p=>p.rank-b*p.score)); return x.map(v=>a+b*v);
}
function isotone(data: Pair[], x: number[]) {
  const sorted=[...data].sort((a,b)=>a.score-b.score); const blocks:{min:number;max:number;sum:number;n:number}[]=[];
  sorted.forEach((p,i)=>{blocks.push({min:i,max:i,sum:p.rank,n:1});while(blocks.length>1){const u=blocks.at(-2)!,v=blocks.at(-1)!;if(u.sum/u.n>=v.sum/v.n)break;blocks.splice(-2,2,{min:u.min,max:v.max,sum:u.sum+v.sum,n:u.n+v.n});}});
  const fitted:number[]=[]; blocks.forEach(b=>{for(let i=b.min;i<=b.max;i++)fitted[i]=b.sum/b.n;});
  return x.map(v=>{let i=sorted.findIndex(p=>p.score>=v);if(i<0)i=sorted.length-1;if(i===0)return fitted[0];const x0=sorted[i-1].score,x1=sorted[i].score,t=x1===x0?0:(v-x0)/(x1-x0);return fitted[i-1]+t*(fitted[i]-fitted[i-1]);});
}
function loess(data: Pair[], x: number[]) { return x.map(v=>{const near=[...data].sort((a,b)=>Math.abs(a.score-v)-Math.abs(b.score-v)).slice(0,Math.max(5,Math.ceil(data.length*.35)));const h=Math.max(...near.map(p=>Math.abs(p.score-v)),.01);const weighted=near.map(p=>({...p,w:(1-(Math.abs(p.score-v)/h)**3)**3}));const sw=weighted.reduce((s,p)=>s+p.w,0),mx=weighted.reduce((s,p)=>s+p.w*p.score,0)/sw,my=weighted.reduce((s,p)=>s+p.w*p.rank,0)/sw,d=weighted.reduce((s,p)=>s+p.w*(p.score-mx)**2,0),b=d?weighted.reduce((s,p)=>s+p.w*(p.score-mx)*(p.rank-my),0)/d:0;return my+b*(v-mx);}); }
const fit=(name:Kind,data:Pair[],xs:number[])=>name==='linéaire'?linear(data,xs):name==='polynomiale'?poly(data,xs):name==='robuste'?robust(data,xs):name==='isotone'?isotone(data,xs):loess(data,xs);
export function compareModels(records:AffectationRecord[], includeApproximate:boolean):ModelResult[]{
 const all=pairedRecords(records,includeApproximate).map(p=>({score:p.score,rank:p.rank})).sort((a,b)=>a.score-b.score || a.rank-b.rank); if(all.length<12)return[];
 const names:Kind[]=['linéaire','polynomiale','robuste','isotone','LOESS']; const k=Math.min(5,all.length); return names.map(name=>{const errors:number[]=[];for(let fold=0;fold<k;fold++){const train=all.filter((_,i)=>i%k!==fold),test=all.filter((_,i)=>i%k===fold);const pred=fit(name,train,test.map(p=>p.score));test.forEach((p,i)=>errors.push(pred[i]-p.rank));}return{name,mae:errors.reduce((s,e)=>s+Math.abs(e),0)/errors.length,rmse:Math.sqrt(errors.reduce((s,e)=>s+e*e,0)/errors.length),folds:k};}).sort((a,b)=>a.mae-b.mae);
}
export function marginalTable(records:AffectationRecord[], includeApproximate:boolean){const p=pairedRecords(records,includeApproximate).map(x=>({score:x.score,rank:x.rank}));const out:{score:number;gain:number;places:number|null;count:number}[]=[];if(p.length<3)return out;const min=Math.ceil(Math.min(...p.map(x=>x.score))*2)/2,max=Math.floor(Math.max(...p.map(x=>x.score))*2)/2;for(let s=min;s<=max;s+=.5){const a=p.filter(x=>Math.abs(x.score-s)<=.25).map(x=>x.rank),b=p.filter(x=>Math.abs(x.score-(s+.1))<=.25).map(x=>x.rank);out.push({score:s,gain:.1,places:a.length&&b.length?median(a)-median(b):null,count:Math.min(a.length,b.length)});}return out;}
