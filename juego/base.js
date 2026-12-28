// Out of Control! · piezas comunes: matemáticas, texturas dibujadas por código y fusión de geometría.
import * as T from '../lib/three.js?v=2.1';
export{T};
export const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a=1,b=0)=>b+Math.random()*(a-b),TAU=Math.PI*2;
export const ang=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
export const suav=k=>k*k*(3-2*k);
// Azar repetible, para que la placa sea siempre la misma
export const dado=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ── Texturas ── */
export function lienzo(w,h,f,{color=true,rep=0,ani=4}={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:!color}),w,h);const t=new T.CanvasTexture(c);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=ani;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep)}return t}
// Mapa de normales a partir de un dibujo de alturas en grises
export function normales(w,h,f,fuerza=2,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});f(x,w,h);const im=x.getImageData(0,0,w,h),s=im.data,n=new Float32Array(w*h);for(let i=0;i<n.length;i++)n[i]=s[i*4]/255;
  for(let y=0;y<h;y++){const a=(y?y-1:h-1)*w,b=(y<h-1?y+1:0)*w,m=y*w;for(let i=0;i<w;i++){const l=i?i-1:w-1,r=i<w-1?i+1:0,dx=(n[m+l]-n[m+r])*fuerza,dy=(n[b+i]-n[a+i])*fuerza,q=1/Math.sqrt(dx*dx+dy*dy+1),k=(m+i)*4;s[k]=(dx*q*.5+.5)*255;s[k+1]=(dy*q*.5+.5)*255;s[k+2]=(q*.5+.5)*255;s[k+3]=255}}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.anisotropy=o.ani||4;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(o.rep,o.rep2||o.rep)}return t}
export const grano=(c,w,h,n,a,b,r=1)=>{for(let i=0;i<n;i++){const g=rnd(b,a)|0;c.fillStyle=`rgb(${g},${g},${g})`;c.fillRect(Math.random()*w,Math.random()*h,r,r)}};

/* ── Material de personajes y piezas: color por vértice, brillo propio por vértice (e) y destello por instancia (g) ── */
export function material(o={},inst=false){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,...o});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float e;varying float vE;'+(inst?'attribute float g;varying float vG;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvE=e;'+(inst?'vG=g;':''));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vE;'+(inst?'varying float vG;':'')).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vE;'+(inst?'totalEmissiveRadiance+=vec3(1.,.82,.5)*vG;':''))};
  m.customProgramCacheKey=()=>'oc'+inst;return m}
const _m=new T.Matrix4,_q=new T.Quaternion,_e=new T.Euler,_v=new T.Vector3,_s=new T.Vector3,_c=new T.Color;
// Prepara una geometría para fusionarla: posición, giro, escala, color y brillo propio
export function pieza(g,color='#fff',p=[0,0,0],r=[0,0,0],s=1,e=0){g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  _s.set(...(Array.isArray(s)?s:[s,s,s]));g.applyMatrix4(_m.compose(_v.set(...p),_q.setFromEuler(_e.set(...r)),_s));const n=g.attributes.position.count,c=new Float32Array(n*3),b=new Float32Array(n).fill(e);_c.set(color);for(let i=0;i<n;i++){c[i*3]=_c.r;c[i*3+1]=_c.g;c[i*3+2]=_c.b}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('e',new T.Float32BufferAttribute(b,1));return g}
export const junta=l=>T.mergeGeometries(l);
// Oscurece hacia abajo, como sombra de contacto horneada
export function hornea(g,y0,y1,min=.45){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const k=lerp(min,1,cl((p.getY(i)-y0)/(y1-y0),0,1));c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return g}
// Lote de piezas fijas agrupadas por material: muchas piezas, pocas llamadas de dibujo
export class Lote{constructor(){this.l=new Map()}
  pon(m,g,color,p,r,s,e){if(!this.l.has(m))this.l.set(m,[]);this.l.get(m).push(pieza(g,color,p,r,s,e));return this}
  listo(S,sombra=true){for(const[m,l]of this.l){const o=new T.Mesh(junta(l),m);l.forEach(g=>g.dispose());o.castShadow=sombra&&!m.transparent;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}this.l.clear()}}
export const tubo=(pts,r,seg=20,rad=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,rad);
export const caja=(x,y,z,r=.06,s=2)=>new T.RoundedBoxGeometry(x,y,z,s,Math.min(r,x/2.01,y/2.01,z/2.01));
export const cil=(a,b,h,s=20,ab=false)=>new T.CylinderGeometry(a,b,h,s,1,ab);
// El perfil se ordena de abajo hacia arriba para que las caras miren hacia afuera
export const torno=(p,s=24)=>new T.LatheGeometry((p[0][1]>p.at(-1)[1]?[...p].reverse():p).map(([x,y])=>new T.Vector2(x,y)),s);
