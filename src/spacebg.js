// deep-space backdrop: parallax star layers, a painted milky way band, shooting stars
import {paint,rng,fbm,dq} from "./pix.js";

const TH=360;
const STAR_COLS=["#ffffff","#dfe8ff","#bcd2ff","#ffe9c4","#ffd0a8","#cfe0ff"];

function starTile(lw,seed,n,bright){
  const R=rng(seed);
  return paint(lw,TH,P=>{
    for(let i=0;i<n;i++){
      const x=(R()*lw)|0,y=(R()*TH)|0,c=STAR_COLS[(R()*STAR_COLS.length)|0];
      if(bright&&R()<.12){P(x,y,c);P(x-1,y,c);P(x+1,y,c);P(x,y-1,c);P(x,y+1,c);P(x,y,"#ffffff")}
      else P(x,y,c);
    }
  });
}

// ramps for the band: dark edge to bright core
const RAMPS={
  blue:["#0b1030","#16204e","#243270","#3a4a92","#5a6cb4","#8ea0d8","#c8d4f4"],
  violet:["#140a2c","#24124a","#38186a","#52248a","#7438a6","#9c62c4","#d0a8ec"]
};

function bandTile(lw,seed,ramp){
  const R=rng(seed),pal=RAMPS[ramp],BT=720,slope=lw/BT;
  const per=(fx,y,sd,o)=>{const t=y/BT;return fbm(fx,y*.045,sd,o)*(1-t)+fbm(fx,(y-BT)*.045,sd,o)*t};
  const centre=y=>lw*.15+y*slope+Math.sin(y/BT*Math.PI*2+seed)*lw*.05;
  const wrapD=(x,c)=>{let d=((x-c)%lw+lw)%lw;return Math.min(d,lw-d)};
  return paint(lw,BT,P=>{
    for(let y=0;y<BT;y++){
      const c=centre(y),wdt=lw*(.13+.03*Math.sin(y/BT*Math.PI*4+seed));
      for(let x=0;x<lw;x++){
        const d=wrapD(x,c)/wdt;if(d>1.7)continue;
        let v=Math.max(0,1-d)*.85+per(x*.045,y,seed,4)*.55-.35;
        const dust=per(x*.09+40,y,seed+9,3);
        if(dust>.6&&d<.8)v-=(dust-.6)*2;
        if(v<=.05)continue;
        const i=dq(v,pal.length,x,y);if(i<=0)continue;
        P(x,y,pal[i]);
      }
    }
    for(let i=0;i<lw*5;i++){
      const y=(R()*BT)|0,c=centre(y),wdt=lw*(.13+.03*Math.sin(y/BT*Math.PI*4+seed));
      const x=((Math.round(c+(R()+R()+R()-1.5)*wdt*1.1))%lw+lw)%lw;
      P(x,y,R()<.3?"#ffffff":pal[pal.length-1]);
    }
  });
}

function galaxySprite(seed){
  const R=rng(seed),w=19,h=11;
  return paint(w,h,P=>{
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=(x-w/2)/(w/2),dy=(y-h/2)/(h/2),d=Math.hypot(dx,dy);if(d>1)continue;
      const a=Math.atan2(dy,dx),arm=.5+.5*Math.sin(a*2-d*7+seed);
      const v=(1-d)*(.55+arm*.6);
      const pal=["#2a2a5a","#4a4a86","#8a86c4","#d8d4f4"];
      const i=dq(v,pal.length+1,x,y)-1;if(i>=0)P(x,y,pal[Math.min(3,i)]);
    }
    P(9,5,"#ffffff");P(10,5,"#fff4d8");
  });
}

export function makeSpaceBg(lw){
  return {lw,
    far:starTile(lw,11,Math.round(lw*1.6),false),
    mid:starTile(lw,23,Math.round(lw*.45),false),
    near:starTile(lw,37,Math.round(lw*.09),true),
    blue:bandTile(lw,3,"blue"),
    violet:bandTile(lw,5,"violet"),
    gal:[galaxySprite(1),galaxySprite(4),galaxySprite(7)],
    shoot:null,nextShoot:0};
}

// draw a tile scrolled vertically; mirrored every other repeat so seams vanish
function scroll(g,img,off,lh,alpha){
  if(alpha<=0)return;g.globalAlpha=alpha;const T=img.height;
  const base=((off%T)+T)%T;
  for(let y=Math.round(base-T);y<lh;y+=T)if(y+T>0)g.drawImage(img,0,y);
  g.globalAlpha=1;
}

const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

export function drawSpaceBg(w,now){
  const {g,lw,lh,PX,SC}=w,cam=w.cam;
  const sa=sm(4400,7200,cam);if(sa<=0)return;
  if(!w.spaceBg||w.spaceBg.lw!==lw)w.spaceBg=makeSpaceBg(lw);
  const B=w.spaceBg,k=SC/PX;
  // milky way bands by altitude
  const bandA=sa*sm(7000,9500,cam)*(1-sm(24000,28000,cam))*.55;
  const bandB=sa*sm(24000,28000,cam)*(1-sm(42000,47000,cam))*.6;
  scroll(g,B.blue,cam*k*.12,lh,bandA);
  scroll(g,B.violet,cam*k*.12+137,lh,bandB);
  // star layers
  scroll(g,B.far,cam*k*.05,lh,sa*.75);
  scroll(g,B.mid,cam*k*.1,lh,sa*.9);
  const tw=.65+.35*Math.sin(now/520);
  scroll(g,B.near,cam*k*.2,lh,sa*tw);
  // a few faint far galaxies drifting with the far layer
  if(cam>8000){g.globalAlpha=sa*.8;for(let i=0;i<3;i++){const span=lh+60,y=((cam*k*.06+i*span/3+i*41)%span)-30;g.drawImage(B.gal[i],Math.round(lw*(.12+i*.37)%lw),Math.round(y))}g.globalAlpha=1}
  // shooting stars every few seconds once in space
  if(cam>7400&&!w.rmotion){
    if(!B.shoot&&now>B.nextShoot){const R=Math.random;B.shoot={t0:now,x:R()*lw*.8+lw*.1,y:R()*lh*.45,dx:(R()<.5?-1:1)*(1.6+R()),dy:.7+R()*.4};B.nextShoot=now+3500+R()*5000}
    const s=B.shoot;if(s){const e=(now-s.t0)/650;if(e>1)B.shoot=null;else{const hx=s.x+s.dx*e*70,hy=s.y+s.dy*e*70;for(let j=0;j<18;j++){const q=j/18;g.globalAlpha=(1-q)*(1-e*.6);g.fillStyle=j<2?"#ffffff":"#bcd2ff";g.fillRect(Math.round(hx-s.dx*j*1.4),Math.round(hy-s.dy*j*1.4),1,1)}g.globalAlpha=1}}
  }
}
