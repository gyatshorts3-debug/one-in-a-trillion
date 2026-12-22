// pixel art toolkit: every sprite is drawn on its own native grid, no smoothing, no rotation
export function cv(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
export function paint(w,h,fn){const c=cv(w,h),x=c.getContext("2d");const P=(a,b,col,ww=1,hh=1)=>{if(!col)return;x.fillStyle=col;x.fillRect(a,b,ww,hh)};fn(P,x,c);return c}
export function pmap(rows,pal){const h=rows.length,w=Math.max(...rows.map(r=>r.length));return paint(w,h,P=>rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch])P(x,y,pal[ch])})))}
export function flipX(src){const c=cv(src.width,src.height),x=c.getContext("2d");x.translate(src.width,0);x.scale(-1,1);x.drawImage(src,0,0);return c}
export function rot90(src,n=1){let s=src;for(let k=0;k<n;k++){const c=cv(s.height,s.width),x=c.getContext("2d");x.translate(s.height,0);x.rotate(Math.PI/2);x.drawImage(s,0,0);s=c}return s}

export const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
// v in 0..1 -> palette index with ordered dithering
export function dq(v,n,x,y){v=Math.max(0,Math.min(1,v));const t=v*(n-1),i=Math.floor(t),f=t-i;return Math.min(n-1,i+(f*16>BAYER[y&3][x&3]+.5?1:0))}

export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2246822519);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function vnoise(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
export function fbm(x,y,s=0,o=4){let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=vnoise(x*f,y*f,s+i*17)*a;n+=a;a*=.5;f*=2.03}return t/n}

const L0=(()=>{const l=[-.62,-.55,.56],m=Math.hypot(...l);return l.map(v=>v/m)})();
// shaded sphere. ramp: dark->light. tex(nx,ny,nz,x,y) may return {ramp,mul,add,col}
export function sphere(r,ramp,o={}){const d=r*2+1,light=o.light||L0,amb=o.amb??.12,outline=o.outline;
  return paint(d,d,P=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=Math.hypot(x,y);if(q>r+.35)continue;
    const nx=x/r,ny=y/r,nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));let l=Math.max(0,nx*light[0]+ny*light[1]+nz*light[2]);l=amb+(1-amb)*l;
    let rp=ramp;if(o.tex){const t=o.tex(nx,ny,nz,x,y,l);if(t){if(t.col){P(x+r,y+r,t.col);continue}if(t.ramp)rp=t.ramp;if(t.mul!==undefined)l*=t.mul;if(t.add)l+=t.add}}
    if(outline&&q>r-.9){P(x+r,y+r,outline);continue}
    P(x+r,y+r,rp[dq(l,rp.length,x+r,y+r)])}})}

// soft blobby cloud from circles, shaded top-light, flat-ish base
export function cloudSprite(w,h,seed,ramp){const R=rng(seed),blobs=[];const n=3+Math.floor(w/14);for(let i=0;i<n;i++){const t=(i+.5)/n,cx=w*(.12+t*.76)+(R()-.5)*6,rr=h*(.32+R()*.3)*(1-Math.abs(t-.5)*.9);blobs.push([cx,h-rr*.75-2,rr])}
  return paint(w,h,P=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let best=-1;for(const [cx,cy,rr] of blobs){const d=Math.hypot(x-cx,(y-cy)*1.15)/rr;if(d<1)best=Math.max(best,1-d)}if(best<0||y>h-2)continue;
    const top=Math.min(...blobs.map(b=>b[1]-b[2]));let l=1-(y-top)/(h-top)*.85+fbm(x*.15,y*.15,seed,2)*.25-.1;if(best<.12)l-=.25;P(x,y,ramp[dq(l,ramp.length,x,y)])}})}

// 3x5 pixel font
const G={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101110011",R:"110101110101101",S:"011100010001110",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111",
  "0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110","$":"010111110011111",",":"000000000010100",".":"000000000000010","'":"010010000000000"," ":"000000000000000","!":"010010010000010"};
export function text(P,s,x,y,col,shadow){let cx=x;for(const ch of s.toUpperCase()){const g=G[ch]||G[" "];if(shadow)for(let i=0;i<15;i++)if(g[i]==="1")P(cx+i%3+1,y+(i/3|0)+1,shadow);for(let i=0;i<15;i++)if(g[i]==="1")P(cx+i%3,y+(i/3|0),col);cx+=ch===" "?3:4}return cx-x}
export const textW=s=>[...s].reduce((w,ch)=>w+(ch===" "?3:4),0)-1;
