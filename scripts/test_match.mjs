import {gunzipSync} from "node:zlib";
import {BANK_DATA,BANK_KEY} from "../src/bank.js";
import {buildIndex,judge,TIER_PTS,norm} from "../src/match.js";
const u=Buffer.from(BANK_DATA,"base64").map((c,i)=>c^BANK_KEY.charCodeAt(i%BANK_KEY.length));
const bank=JSON.parse(gunzipSync(u).toString());
let fails=0,checked=0;
for(const q of [...bank.questions,bank.vault]){
  const idx=buildIndex(q);
  for(const a of q.answers){
    for(const s of [a[0],...a[2]]){
      if(!norm(s)) continue;
      checked++;
      const r=judge(idx,s);
      if(r.kind!=="hit"||TIER_PTS[q.answers[r.index][1]]<TIER_PTS[a[1]]){fails++; if(fails<15) console.log("FAIL",q.id,s,r);}
    }
  }
  const tc=[0,0,0,0,0,0];q.answers.forEach(a=>tc[a[1]]++);
  console.log(`Q${q.id} ${q.answers.length} answers tiers ${tc.join("/")} oiat:`,q.answers.filter(a=>a[1]===5).map(a=>a[0]).join(", "));
}
console.log("checked",checked,"fails",fails);
const t=(qi,s)=>{const q=qi===9?bank.vault:bank.questions.find(x=>x.id===qi);const r=judge(buildIndex(q),s);console.log(qi,JSON.stringify(s),r.kind,r.index!==undefined?q.answers[r.index].slice(0,2):"",r.line||"");};
t(1,"jump king");t(1,"JUMPKING");t(1,"jump kng");t(1,"the trees hate you");t(1,"roblox");t(1,"fisch");t(1,"geometry dash");t(1,"gd");t(1,"asdfgh");
t(2,"lronic");t(2,"lrhonic");t(2,"detroitdweller");t(2,"not_cookiee");t(2,"tornnado22");
t(3,"gamble");t(3,"!gamble");t(3,"!minecraftincidentof2025");t(4,"lickyt1bald");t(4,"Bald");t(4,"doesheknow");t(4,"kappa");t(4,"hampter");
t(5,"zoinkgd");t(5,"mauthemaus");t(6,"alfred the butler");t(6,"drain pasta");t(6,"the 45 homes");t(6,"pre zoink raid");t(6,"zoink raid");
t(7,"sign dummy");t(7,"tts");t(7,"24 hr stream");t(8,"scrooge");t(8,"greedy");t(8,"generous");t(8,"bald");t(9,"tornnado22");t(9,"juliesiina");t(9,"ripe_cloud");

t(7,"rayman");t(7,"punch");t(7,"potty word");t(6,"sprinkler");t(6,"jupiter");t(1,"trees");t(1,"getting over");t(2,"succ");t(4,"hampt");t(5,"zoink");t(8,"stingy guy");t(1,"zzzz");t(2,"qwerty");t(1,"silksong");t(6,"butler");t(3,"discord");t(1,"persona");
t(12,"unc");t(12,"uncle");t(12,"greedy t");t(12,"greedy");t(12,"lickitung");t(12,"dictator_t");t(12,"danny");t(12,"wicky");
t(13,"malenia");t(13,"the worm");t(13,"kight");t(13,"godrick");t(13,"giygas");t(13,"margit");t(13,"mom");t(13,"draedon");t(13,"moonlord");
t(14,"nine circles");t(14,"nc");t(14,"b");t(14,"toe");t(14,"toe2");t(14,"tidal wave");t(14,"fingerdash");t(14,"decode");
t(15,"tifa");t(15,"aeris");t(15,"sellen");t(15,"joel");t(15,"robin");t(15,"johnny silverhand");t(15,"erica");
