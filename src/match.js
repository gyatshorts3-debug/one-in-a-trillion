export const TIER_PTS=[10,15,30,60,85,100];

export function norm(s){
  let t=String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  t=t.replace(/^(the|a|an)\s+/,"");
  t=t.replace(/[^a-z0-9]/g,"");
  if(t.startsWith("lickyt1")&&t.length>7) t=t.slice(7);
  return t;
}

function lev(a,b,max){
  if(Math.abs(a.length-b.length)>max) return max+1;
  const m=a.length,n=b.length,d=[];
  for(let i=0;i<=m;i++){ d.push(new Array(n+1).fill(0)); d[i][0]=i; }
  for(let j=0;j<=n;j++) d[0][j]=j;
  for(let i=1;i<=m;i++){
    let rowMin=Infinity;
    for(let j=1;j<=n;j++){
      const c=a[i-1]===b[j-1]?0:1;
      let v=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,d[i-2][j-2]+1);
      d[i][j]=v; if(v<rowMin) rowMin=v;
    }
    if(rowMin>max) return max+1;
  }
  return d[m][n];
}

const STOP=new Set(["the","a","an","of","on","in","to","and","my","his"]);
export function tokens(s){ return String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/^lickyt1/,"").split(/[^a-z0-9]+/).filter(t=>t&&!STOP.has(t)); }
export function buildIndex(q){
  const map=new Map();
  q.answers.forEach((a,i)=>{
    for(const k of new Set([a[0],...a[2]].map(norm))){
      if(!k) continue;
      const cur=map.get(k);
      if(cur===undefined||TIER_PTS[q.answers[i][1]]>TIER_PTS[q.answers[cur][1]]) map.set(k,i);
    }
  });
  const toks=q.answers.map(a=>[a[0],...a[2]].map(tokens));
  return {map,keys:[...map.keys()],q,toks};
}

export function allowedDist(len){ return len>=8?2:len>=4?1:0; }

// returns {kind:"hit",index} | {kind:"maybe",index} | {kind:"reject",line} | {kind:"miss"}
export function judge(idx,input){
  const k=norm(input);
  if(!k) return {kind:"empty"};
  const q=idx.q;
  if(q.rejected&&q.rejected.words.map(norm).includes(k)) return {kind:"reject",line:q.rejected.line};
  if(idx.map.has(k)) return {kind:"hit",index:idx.map.get(k)};
  const max=allowedDist(k.length);
  if(!max) return {kind:"miss"};
  let best=null,bd=max+1;
  for(const key of idx.keys){
    if(Math.abs(key.length-k.length)>max) continue;
    if(allowedDist(key.length)===0) continue;
    const d=lev(k,key,max);
    if(d<bd||(d===bd&&best!==null&&TIER_PTS[q.answers[idx.map.get(key)][1]]>TIER_PTS[q.answers[idx.map.get(best)][1]])){bd=d;best=key;}
  }
  if(best!==null&&bd<=max) return {kind:"maybe",index:idx.map.get(best)};
  // kinder: every word typed appears in an answer ("rayman" -> "Buy Rayman"), or the answer contains what was typed
  if(k.length>=4){
    const it=tokens(input);let cand=null,cs=1e9;
    const score=(i,extra)=>{const s=extra*10+(q.answers[i][3]?1000:0)-TIER_PTS[q.answers[i][1]]/100;if(s<cs){cs=s;cand=i}};
    q.answers.forEach((a,i)=>{
      for(const t of idx.toks[i]){
        if(it.length&&it.every(w=>t.some(x=>x===w||(w.length>=4&&(x.startsWith(w)||(x.length>=4&&w.startsWith(x))))))){score(i,t.join("").length-k.length);break}
      }
    });
    for(const key of idx.keys){ if(key.length>k.length&&key.includes(k)&&k.length>=key.length*.3) score(idx.map.get(key),key.length-k.length); }
    if(cand!==null) return {kind:"maybe",index:cand};
  }
  return {kind:"miss"};
}
