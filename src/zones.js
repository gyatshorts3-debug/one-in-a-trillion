// location title cards shown the first time a run climbs into each zone
const ZONES=[
  {a:300,name:"THE NEIGHBORHOOD",sub:"45 homes. Guess who owns them."},
  {a:1000,name:"THE CLOUD DECK",sub:"Alfred parks the helicopter here."},
  {a:1850,name:"THE 45 CLOUD MANSIONS",sub:"All his. Allegedly."},
  {a:3500,name:"SUNSET STRIP",sub:"The blimp is not paid off."},
  {a:5300,name:"THE TWILIGHT",sub:"Last stop for the snow."},
  {a:7400,name:"THE EDGE OF SPACE",sub:"The sprinkler man can't reach you now."},
  {k:"station",name:"LICKY STATION",sub:"Built with channel points."},
  {k:"moon",name:"THE MOON",sub:"He planted a flag. It's a prop."},
  {k:"mars",name:"MARS",sub:"Still no PS5 up here."},
  {a:17200,name:"THE GOLD BELT",sub:"Mined for one Fortnite token."},
  {k:"jupiter",name:"JUPITER",sub:"Site of the Jupiter Incident."},
  {k:"saturn",name:"SATURN",sub:"The rings were on sale."},
  {a:26300,name:"DEEP SPACE",sub:"Chat can't hear you out here."},
  {k:"galaxy",name:"THE GALAXY",sub:"Somehow still larping poor."},
  {a:42000,name:"THE EDGE",sub:"Nobody climbs this far."},
  {k:"hole",name:"THE BLACK HOLE",sub:"Where the subs go."},
  {k:"trillion",name:"PLANET TRILLION",sub:"One in a trillion."},
  {a:56000,name:"GOLD SPACE",sub:"It just keeps going."}
];
function trigger(world,z){
  if(!z.k)return z.a;
  const m=world.L.find(m=>m.k===z.k&&!m.skip);
  return m?m.a-140:Infinity;
}
let seen=new Set(),plan=[],t0=0,cur=null,fadeT=null;
const el=()=>document.getElementById("zone");
const GAP=280,LAND_LEAD=3200,LAND_CLEAR=350;
function put(z){const e=el();if(!e)return;clearTimeout(fadeT);e.classList.remove("out");
  if(cur===z){return}
  e.querySelector(".zn").textContent=z.name;e.querySelector(".zs").textContent=z.sub;
  e.classList.remove("on");void e.offsetWidth;e.classList.add("on");cur=z}
function hide(){const e=el();if(!e||!cur)return;cur=null;e.classList.add("out");clearTimeout(fadeT);fadeT=setTimeout(()=>{if(!cur)e.classList.remove("on","out")},260)}
export function resetZones(){seen=new Set();plan=[];cur=null;clearTimeout(fadeT);const e=el();if(e)e.classList.remove("on","out")}
// build the card schedule for one climb. timeAt(frac) gives ms after the climb starts when the camera has covered that fraction
export function planZones(world,base,target,dur,timeAt,now){
  plan=[];t0=now;hide();if(dur<400||target<=base)return;
  const hits=[];
  for(const z of ZONES){if(seen.has(z.name))continue;const t=trigger(world,z);if(t>base&&t<=target)hits.push({z,t})}
  hits.sort((a,b)=>a.t-b.t);hits.forEach(h=>seen.add(h.z.name));
  if(!hits.length)return;
  const land=hits.pop(),landStart=Math.max(250,dur-LAND_LEAD),landEnd=dur-LAND_CLEAR;
  const pass=hits.map(h=>({z:h.z,start:timeAt((h.t-base)/(target-base))}));
  for(let i=0;i<pass.length;i++){const next=i+1<pass.length?pass[i+1].start:landStart;pass[i].end=next-GAP}
  plan=pass.filter(c=>c.end-c.start>350&&c.start<landStart-GAP);
  if(landEnd-landStart>900)plan.push({z:land.z,start:landStart,end:landEnd});
}
export function skipZones(){plan=[];hide()}
export function zoneTick(now){
  const t=now-t0;const c=plan.find(c=>t>=c.start&&t<c.end);
  if(c)put(c.z);else hide();
}
