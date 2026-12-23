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
let seen=new Set(),cur=null,shownAt=0,pending=null,hideT=null;
const el=()=>document.getElementById("zone");
export function resetZones(){seen=new Set();cur=null;pending=null;clearTimeout(hideT);const e=el();if(e)e.classList.remove("on")}
function show(z,now){
  const e=el();if(!e)return;
  e.querySelector(".zn").textContent=z.name;e.querySelector(".zs").textContent=z.sub;
  e.classList.remove("on");void e.offsetWidth;e.classList.add("on");
  cur=z;shownAt=now;clearTimeout(hideT);hideT=setTimeout(()=>{e.classList.remove("on");cur=null},1500);
}
// call every frame during a climb
export function zoneTick(world,now){
  const cam=world.cam;let best=null;
  for(const z of ZONES){if(seen.has(z.name))continue;const t=trigger(world,z);if(cam>=t){seen.add(z.name);best=z}}
  if(best)pending=best;
  if(pending&&(!cur||now-shownAt>650)){show(pending,now);pending=null}
}
// zones below the start altitude count as already seen
export function primeZones(world,startCam){for(const z of ZONES){if(startCam>=trigger(world,z))seen.add(z.name)}}
