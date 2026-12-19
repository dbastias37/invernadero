// Geometría del visor de personajes. Coordenadas en metros, mirando hacia +Z.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T };
export const {sin,cos,sqrt,abs,max,min,PI,exp,pow}=Math, TAU=2*PI, clamp=(x,a=0,b=1)=>max(a,min(b,x)), mix=(a,b,x)=>a+(b-a)*x;
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function smooth(x){x=clamp(x);return x*x*(3-2*x)}
export const sp=(x,a)=>Math.sign(x)*pow(abs(x),a);
export function group(parent,name='',x=0,y=0,z=0){
  const g=new T.Group(); g.position.set(x,y,z);g.name=name; parent?.add(g); return g;
}
export const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
export function mesh(parent,geo,col,x=0,y=0,z=0){
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
  if(!geo.attributes.normal)geo.computeVertexNormals();
  geo.deleteAttribute('uv');geo.clearGroups();
  const p=geo.attributes.position, c=new Float32Array(p.count*3);
  if(typeof col==='function'){
    for(let i=0;i<p.count;i++)col(p.getX(i),p.getY(i),p.getZ(i),i).toArray(c,i*3)
  } else {
    const color=new T.Color(col);
    for(let i=0;i<p.count;i++)color.toArray(c,i*3)
  }
  geo.setAttribute('color',new T.BufferAttribute(c,3));
  const obj=new T.Mesh(geo,material); obj.position.set(x,y,z); parent.add(obj); return obj;
}
// Solo se usa al construir una figura para el juego. Nunca se reducen las
// secciones dinámicas de shell ni la geometría de la galería.
let calidad=1;
export function nivel(k,f){
  const prev=calidad;
  try{calidad=k;return f()} finally{calidad=prev}
}
const lados=(n,lim)=>calidad===1?n:Math.max(lim,Math.round(n*calidad));
export function ball(g,c,x,y,z,rx,ry=rx,rz=rx,n=14){
  n=lados(n,6);const geo=new T.SphereGeometry(1,n,max(calidad<.6?4:6,Math.floor(n*.67)));
  geo.scale(rx,ry,rz);return mesh(g,geo,c,x,y,z)
}
export function box(g,c,x,y,z,w,h,d,r=0){
  return mesh(g,r&&calidad>.64?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function ring(g,c,x,y,z,r,t,n=28,arc=TAU){
  return mesh(g,new T.TorusGeometry(r,t,lados(7,4),lados(n,9),arc),c,x,y,z)
}
// Grilla de anillos sin costura. Se conserva la topología al deformarse.
export function shell(n,m,f,closed=true,geo=new T.BufferGeometry()){
  const step=closed?n:n+1;
  const buf=geo.attributes.position?.array||new Float32Array(step*(m+1)*3);
  for(let j=0,i=0;j<=m;j++)for(let k=0;k<step;k++,i+=3){
    const p=f(k/n,j/m,k,j);
    buf[i]=p[0];buf[i+1]=p[1];buf[i+2]=p[2];
  }
  if(!geo.index){
    const idx=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=step*j+i,b=step*j+(i+1)%step;
      idx.push(a,b,a+step,b,b+step,a+step)
    }
    geo.setIndex(idx);geo.setAttribute("position",new T.BufferAttribute(buf,3))
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();return geo;
}
export function sample(list,t){
  let n=list.length-1,x=clamp(t)*n,i=min(n-1,Math.floor(x)),s=x-i;
  let a=list[max(0,i-1)],b=list[i],c=list[i+1],d=list[min(n,i+2)];
  return b.map((p,j)=>{let q=c[j],v1=(q-a[j])*.5,v2=(d[j]-p)*.5;
    return p+s*(v1+s*(3*(q-p)-2*v1-v2+s*(2*(p-q)+v1+v2)))
  })
}
export function form(g,c,profile,n=28,steps=2,power=1,deform=null){
  n=lados(n,8);steps=lados(steps,1);
  const pf=profile.map(([y,w,d=w,z=0,x=0])=>[y,w,d,z,x]);
  const m=(pf.length-1)*steps;
  const rows=Array.from({length:m+1},(_,i)=>sample(pf,i/m));
  const geo=shell(n,m,(u,t,k,j)=>{
    const [y,w,d,z,x]=rows[j],a=TAU*u;
    const pt=[x+max(.00001,w)*sp(sin(a),power),y,z+max(.00001,d)*sp(cos(a),power)];
    return deform?deform(...pt,a,t):pt
  });
  return mesh(g,geo,c)
}
// Barrido de sección elíptica, con orientación estable a lo largo de la curva.
export function lock(g,c,pts,ref=[0,0,1],n=10,res=3){
  n=lados(n,4);res=lados(res,1);
  const list=pts.map(([x,y,z,w,h=w])=>[x,y,z,w,h]),m=(list.length-1)*res;
  const rows=Array.from({length:m+1},(_,i)=>sample(list,i/m));
  let R=v(...ref).normalize();
  const frames=rows.map((row,j)=>{
    const D=v(...rows[min(m,j+1)]).sub(v(...rows[max(0,j-1)])).normalize();
    if(abs(D.dot(R))>.999)R=abs(D.x)<.95?v(1,0,0):v(0,1,0);
    const X=v().crossVectors(D,R).normalize(),Z=v().crossVectors(X,D).normalize();
    R=Z; return [X,Z]
  });
  return mesh(g,shell(n,m,(u,t,k,j)=>{
    const [x,y,z,w,d]=rows[j],[X,Z]=frames[j];
    const a=sin(TAU*u)*max(.00001,w),b=cos(TAU*u)*max(.00001,d);
    return [x+X.x*a+Z.x*b,y+X.y*a+Z.y*b,z+X.z*a+Z.z*b]
  }),c)
}
export function cord(g,c,points,r=.003,n=8,res=2){
  return lock(g,c,points.map(p=>[...p,r]),[0,0,1],n,res)
}
// Se agrupan las piezas fijas por transformación para no dibujar cada detalle aparte.
export function pack(g){
  for(const o of g.children.slice())if(o.isGroup)pack(o);
  const all=g.children.filter(o=>o.isMesh&&!o.userData.flex);
  if(!all.length)return;
  let count=0,ni=0;for(const o of all){count+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}
  const geo=new T.BufferGeometry();
  for(let key of ['position','normal','color'])geo.setAttribute(key,new T.BufferAttribute(new Float32Array(3*count),3));
  const ind=new (count>65535?Uint32Array:Uint16Array)(ni);
  let off=0,base=0;
  for(const o of all){
    o.updateMatrix();o.geometry.applyMatrix4(o.matrix);
    const src=o.geometry;
    for(const key in geo.attributes)geo.attributes[key].array.set(src.attributes[key].array,3*base);
    for(const i of src.index.array)ind[off++]=i+base;
    base+=src.attributes.position.count;
    g.remove(o);src.dispose()
  }
  geo.setIndex(new T.BufferAttribute(ind,1));
  const merged=new T.Mesh(geo,material);merged.name=g.name+'_malla';g.add(merged)
}
export function flex(g,geo,col,name){
  const o=mesh(g,geo,col);o.frustumCulled=false;o.userData.flex=true;o.name=name;return o
}
export function tint(o,fn){
  const {position:p,color:c}=o.geometry.attributes;const color=new T.Color();
  for(let i=0;i<p.count;i++)fn(color.fromBufferAttribute(c,i),p.getX(i),p.getY(i),p.getZ(i),i).toArray(c.array,i*3)
  return o
}
