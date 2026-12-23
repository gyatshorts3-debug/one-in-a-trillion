import {buildIndex,judge,TIER_PTS} from "./match.js";

export const ROUND_SECONDS=35;
export let MAX_POINTS=800;
export function setRounds(n){MAX_POINTS=n*100}
export const TOP_WORTH=34;
export const worthOf=pts=>pts/MAX_POINTS*TOP_WORTH;
export const money=pts=>"$"+worthOf(pts).toFixed(worthOf(pts)>=10?1:2)+"T";

export class Run{
  constructor(bank){
    this.bank=bank;setRounds(bank.questions.length);
    this.rounds=bank.questions.map(q=>({q,idx:buildIndex(q),answer:null,typed:null,tier:-1,pts:0,status:"open",tries:[]}));
    this.vault=null;
    this.i=0;
  }
  get cur(){ return this.i<this.rounds.length?this.rounds[this.i]:this.vault; }
  get score(){ return this.all().reduce((s,r)=>s+r.pts,0)+(this.bonus||0); }
  all(){ return this.vault?[...this.rounds,this.vault]:this.rounds; }
  hadTop(){ return this.rounds.some(r=>r.tier===5); }
  submit(text){
    const r=this.cur; if(!r||r.status!=="open") return {kind:"closed"};
    const res=judge(r.idx,text);
    r.tries.push({text,kind:res.kind});
    if(res.kind==="hit") this.lock(r,res.index,text);
    return res;
  }
  confirm(index,text){ const r=this.cur; if(r&&r.status==="open") this.lock(r,index,text); }
  lock(r,index,text){
    const a=r.q.answers[index];
    r.answer=a; r.typed=text; r.tier=a[1]; r.pts=TIER_PTS[a[1]]*(r.vault?2:1); r.status="done"; r.index=index;
  }
  timeUp(){ const r=this.cur; if(r&&r.status==="open"){ r.status="timeout"; r.tier=-1; r.pts=0; } }
  next(){
    if(this.i<this.rounds.length) this.i++;
    if(this.i===this.rounds.length&&!this.vault&&!this.hadTop()){
      this.vault={q:this.bank.vault,idx:buildIndex(this.bank.vault),answer:null,typed:null,tier:-1,pts:0,status:"open",tries:[],vault:true};
      return "vault";
    }
    if(this.i>=this.rounds.length&&(!this.vault||this.vault.status!=="open")) return "end";
    return this.vault&&this.i>=this.rounds.length?"vault":"round";
  }
  isVault(){ return this.i>=this.rounds.length&&!!this.vault; }
}

// joke curve: "richer than X% of chat"
export function percentile(pts){ const k=MAX_POINTS/800,z=(pts-260*k)/(120*k); return Math.max(1,Math.min(99,Math.round(100/(1+Math.exp(-1.7*z))))); }

export const LEDGER=[[0,150,"Still streaming from the garage."],[151,250,"Alfred gets paid this week."],[251,350,"The butler gets a raise."],[351,449,"Rich enough to keep larping poor."],[450,9999,"Greedy_T, officially recognized."]];

export function ledger(){const k=MAX_POINTS/800;return LEDGER.map(([a,b,t])=>[Math.round(a*k),b>2000?b:Math.round(b*k),t])}
