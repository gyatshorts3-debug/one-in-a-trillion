import {gunzipSync} from "node:zlib";
import {BANK_DATA,BANK_KEY} from "../src/bank.js";
import {Run,money,percentile} from "../src/engine.js";
const u=Buffer.from(BANK_DATA,"base64").map((c,i)=>c^BANK_KEY.charCodeAt(i%BANK_KEY.length));
const bank=JSON.parse(gunzipSync(u).toString());
function play(answers,vaultAns){
  const run=new Run(bank); let state="round";
  run.rounds.map(r=>Array.isArray(answers)?answers[run.rounds.indexOf(r)]:answers[r.q.id]).forEach((a,k)=>{ if(a===null) run.timeUp(); else { const r=run.submit(a); if(r.kind==="maybe") run.confirm(r.index,a); } state=run.next(); });
  if(state==="vault"){ const r=run.submit(vaultAns); if(r.kind!=="hit") run.timeUp(); state=run.next(); }
  return {run,state};
}
let {run,state}=play({1:"jump king",2:"lrhonic",3:"gamble",4:"doesheknow",5:"mauthemaus",6:"alfred the butler",7:"sign dummy",8:"scrooge",9:"jackstn24",10:"crashout",11:"spider",12:"lickitung",13:"giygas",14:"b",15:"sellen"});
console.log("A state",state,"score",run.score,money(run.score),"vault?",!!run.vault,run.all().map(r=>r.tier).join(","));
({run,state}=play({1:"brawlhalla",2:"detroitdweller",3:null,4:"bald",5:"asdf",6:"greedy_t",7:"tts",8:"greedy",9:"juliesiina",10:"evo",11:"wii",12:"unc",13:"malenia",14:null,15:"tifa"},"tornnado22"));
console.log("B state",state,"score",run.score,money(run.score),"vault?",!!run.vault,run.all().map(r=>r.tier+":"+r.pts).join(","),"pct",percentile(run.score));
({run,state}=play({1:"brawlhalla",2:"detroitdweller",3:null,4:"bald",5:"asdf",6:"greedy_t",7:"tts",8:"greedy",9:"juliesiina",10:"evo",11:"wii",12:"unc",13:"malenia",14:null,15:"tifa"},"juliesiina"));
console.log("C state",state,"score",run.score,run.all().map(r=>r.pts).join(","));
