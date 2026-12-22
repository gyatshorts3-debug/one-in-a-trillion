import {spr} from "./art.js";

function mansionArt(){
  return spr(220,132,(P,x)=>{
    for(let y=0;y<132;y++){const t=y/132;P(0,y,`rgb(${Math.round(120+t*90)},${Math.round(190+t*30)},255)`,220,1)}
    // sun
    for(let y=-9;y<=9;y++)for(let i=-9;i<=9;i++)if(Math.hypot(i,y)<=9)P(190+i,16+y,Math.hypot(i,y)>7.8?"#f0b030":"#ffe88a");
    // hills + lawn
    P(0,78,"#5fae5a",220,54);for(let i=0;i<220;i+=6)P(i,78,"#79c46e",3,1);
    // main house
    const W="#f6f1e6",S="#d9d0bd",R="#8a3b2e",G="#9fd8ff";
    P(40,40,W,140,40);P(40,79,S,140,1);
    for(let i=0;i<9;i++)P(36+i*2,39-i,i%2?R:"#a14a3a",148-i*4,1);
    // wings
    P(14,52,W,30,28);P(176,52,W,30,28);for(let i=0;i<5;i++){P(12+i,51-i,R,34-i*2,1);P(174+i,51-i,R,34-i*2,1)}
    // columns + door
    for(let i=0;i<6;i++){P(86+i*9,46,"#ffffff",3,33);P(86+i*9,79,S,3,1)}P(84,44,"#ffffff",52,3);
    P(105,60,"#6b3f2e",10,19);P(106,61,"#8a5a3e",8,17);P(112,69,"#ffcf4a",1,2);
    // windows
    const win=(x,y)=>{P(x,y,"#5b5f68",7,8);P(x+1,y+1,G,5,6);P(x+1,y+1,"#e8f8ff",2,2);P(x+3,y+1,"#5b5f68",1,6)};
    for(let r=0;r<2;r++){for(let i=0;i<4;i++)win(46+i*10,44+r*16);for(let i=0;i<4;i++)win(140+i*10,44+r*16)}
    for(let i=0;i<2;i++){win(18+i*12,60);win(180+i*12,60)}
    // chimneys + flag
    P(60,22,"#b4846a",6,10);P(150,22,"#b4846a",6,10);
    // driveway + pool
    P(104,80,"#d9cfb8",12,52);
    P(124,92,"#e9e2d2",78,28);P(127,95,"#2f9be0",72,22);for(let i=0;i<6;i++)P(131+i*11,99+(i%2)*6,"#9fe3ff",6,1);P(127,95,"#1c7cc0",72,2);
    // palm trees
    const palm=(x,y)=>{for(let i=0;i<22;i++)P(x+Math.round(Math.sin(i/6)*2),y+i,"#8a5a2a",3,1);const L=[[-12,0],[-9,-3],[-4,-5],[2,-5],[7,-3],[11,0]];for(const [dx,dy] of L){for(let k=0;k<6;k++)P(x+1+Math.round(dx*k/6),y+Math.round(dy*k/6)+Math.round(k*k/10),"#2f8a3a",3,2)}P(x,y,"#6b4a1e",4,3)};
    palm(20,86);palm(206,84);palm(78,88);
    // lounge chair + licky
    P(140,122,"#ffffff",36,3);P(142,125,"#9aa0a6",2,4);P(172,125,"#9aa0a6",2,4);P(170,116,"#ffffff",6,6);
    P(146,118,"#2c6be0",20,4);P(146,119,"#5ad0ff",20,1);P(150,117,"#f1c7a0",6,1);
    P(164,117,"#f1c7a0",4,4);P(166,113,"#f1c7a0",7,6);P(165,111,"#2a1a10",9,4);P(164,112,"#2a1a10",2,4);P(173,112,"#2a1a10",1,3);
    P(167,115,"#111111",3,1);P(171,115,"#111111",2,1);P(170,115,"#111111",1,1);P(168,118,"#5a3a2a",4,1);
    P(140,119,"#f1c7a0",6,2);P(138,119,"#f1c7a0",3,2);
    P(176,114,"#ff8ad0",3,4);P(177,112,"#3ddc84",1,2);P(176,118,"#d8d8d8",1,4);
    // money pile by the pool
    for(let i=0;i<4;i++)P(184,124-i*2,i%2?"#2fb36c":"#1d6b41",10,2);
  });
}

export function initMansion(el){
  const art=mansionArt();const c=el.querySelector("canvas");c.width=art.width;c.height=art.height;const g=c.getContext("2d");g.imageSmoothingEnabled=false;g.drawImage(art,0,0);
  const PEEK=70;let open=0,dragging=false,startX=0,startOpen=0,w=0;
  const max=()=>{w=el.offsetWidth||Math.min(innerWidth*.6,780);return Math.max(1,w-PEEK)};
  const set=v=>{open=Math.max(0,Math.min(1,v));el.style.transform=`translateX(${(1-open)*max()}px)`;el.classList.toggle("open",open>.95)};
  const snap=v=>{el.classList.add("snap");set(v);setTimeout(()=>el.classList.remove("snap"),350)};
  el.addEventListener("pointerdown",e=>{dragging=true;startX=e.clientX;startOpen=open;el.setPointerCapture(e.pointerId);el.classList.remove("snap");e.preventDefault()});
  el.addEventListener("pointermove",e=>{if(!dragging)return;set(startOpen+(startX-e.clientX)/max())});
  const end=e=>{if(!dragging)return;dragging=false;const moved=Math.abs(e.clientX-startX)>6;if(!moved)snap(open>.5?0:1);else snap(open>(startOpen>.5?.7:.3)?1:0)};
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
  addEventListener("resize",()=>set(open));requestAnimationFrame(()=>set(0));
  return {close:()=>snap(0)};
}
