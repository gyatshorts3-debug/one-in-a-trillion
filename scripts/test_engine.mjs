import {gunzipSync} from "node:zlib";
import {BANK_DATA,BANK_KEY} from "../src/bank.js";
import {Run,money,percentile} from "../src/engine.js";
const u=Buffer.from(BANK_DATA,"base64").map((c,i)=>c^BANK_KEY.charCodeAt(i%BANK_KEY.length));
const bank=JSON.parse(gunzipSync(u).toString());
function play(answers,vaultAns){
  const run=new Run(bank); let state="round";
  answers.forEach((a,k)=>{ if(a===null) run.timeUp(); else { const r=run.submit(a); if(r.kind==="maybe") run.confirm(r.index,a); } state=run.next(); });
  if(state==="vault"){ const r=run.submit(vaultAns); if(r.kind!=="hit") run.timeUp(); state=run.next(); }
  return {run,state};
}
let {run,state}=play(["jump king","lrhonic","gamble","doesheknow","mauthemaus","alfred the butler","sign dummy","scrooge","jackstn24","crashout","spider"]);
console.log("A state",state,"score",run.score,money(run.score),"vault?",!!run.vault,run.all().map(r=>r.tier).join(","));
({run,state}=play(["brawlhalla","detroitdweller",null,"bald","asdf","greedy_t","tts","greedy","juliesiina","evo","wii"],"tornnado22"));
console.log("B state",state,"score",run.score,money(run.score),"vault?",!!run.vault,run.all().map(r=>r.tier+":"+r.pts).join(","),"pct",percentile(run.score));
({run,state}=play(["brawlhalla","detroitdweller",null,"bald","asdf","greedy_t","tts","greedy","juliesiina","evo","wii"],"juliesiina"));
console.log("C state",state,"score",run.score,run.all().map(r=>r.pts).join(","));
