// Guante 2.2. Coordenadas de diseño en cm, salida en metros.
// Una jaula de cuadriláteros con cinco salidas y sin tapas entre palma y dedos.
// El pulgar se origina en la cara palmar, en la base del primer metacarpiano.
import * as T from 'three';
import {material} from './forma.js';
const v=(...a)=>new T.Vector3(...a), delta=(a,b)=>a.clone().sub(b), unit=(a,b)=>delta(a,b).normalize();
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const move=(p,u,k,b,t)=>p.clone().addScaledVector(u,k).addScaledVector(b,t);
const directions=(a,b,c)=>unit(b,a).add(unit(c,b)).normalize();
const palette=['#1f3649','#1d3446','#355266','#20394d','#1c3244','#223c50'].map(c=>new T.Color(c));
const cache=new Map();
// La conectividad y las ponderaciones se calculan una vez. En cada fotograma
// sólo se evalúan los promedios locales de la subdivisión de Catmull-Clark.
function level(n,faces){
 const edges=[],emap=new Map(),fns=Array.from({length:n},()=>[]),vs=fns.map(()=>[]),out=[];
 const id=(a,b)=>a<b?a*65536+b:b*65536+a;
 faces.forEach((f,k)=>f.forEach((a,i)=>{
  const b=f[(i+1)%f.length],key=id(a,b);fns[a].push(k);
  if(!emap.has(key)){vs[a].push(b);vs[b].push(a);emap.set(key,edges.length);edges.push([a,b,k])}
  else edges[emap.get(key)].push(k)
 }));
 const base=n+faces.length;
 faces.forEach((f,k)=>f.forEach((a,i)=>{
  const next=f[(i+1)%f.length],prev=f[(i+f.length-1)%f.length];
  out.push([a,base+emap.get(id(a,next)),n+k,base+emap.get(id(prev,a))]);
 }));
 const stencils=Array.from({length:base+edges.length},()=>new Map());
 const add=(row,i,w)=>row.set(i,(row.get(i)||0)+w);
 const face=(row,f,w)=>faces[f].forEach(i=>add(row,i,w/faces[f].length));
 faces.forEach((_,i)=>face(stencils[n+i],i,1));
 edges.forEach(([a,b,f,g],i)=>{
  if(g==null)throw Error('Borde abierto en la mano');
  const row=stencils[base+i];add(row,a,.25);add(row,b,.25);face(row,f,.25);face(row,g,.25)
 });
 vs.forEach((arr,i)=>{
  const d=arr.length,row=stencils[i];if(!d)return;
  add(row,i,(d-2)/d);
  arr.forEach(j=>add(row,j,1/(d*d)));fns[i].forEach(f=>face(row,f,1/(d*d)));
 });
 const weights=[],indices=[],ends=[];
 for(const row of stencils){for(const [j,w] of row){weights.push(w);indices.push(j*3)}ends.push(weights.length)}
 const w=new Float32Array(weights),ind=new Uint16Array(indices),e=new Uint32Array(ends);
 return {n:e.length,faces:out,apply(a,b){
  for(let i=0,k=0;i<e.length;i++){
   let x=0,y=0,z=0;
   for(;k<e[i];k++){const p=ind[k],h=w[k];x+=a[p]*h;y+=a[p+1]*h;z+=a[p+2]*h}
   b[3*i]=x;b[3*i+1]=y;b[3*i+2]=z
  }
 }}
}
function topology(n,faces,detail){
 const stages=[];
 for(let k=0;k<detail;k++){const s=level(n,faces);faces=s.faces;n=s.n;stages.push(s)}
 const idx=[];
 for(let f of faces)for(let i=2;i<f.length;i++)idx.push(f[0],f[i-1],f[i]);
 return {stages,idx}
}
export function skin20(parent,{mirror=false,detail=2,electric=false}={}){
 const geo=new T.BufferGeometry(),mesh=new T.Mesh(geo,material);mesh.name='Guante continuo';
 mesh.userData={kind:'rubber',flex:true};mesh.frustumCulled=false;parent.add(mesh);
 const cage=new Float32Array(2400),faces=[],colors=[];
 let initial=true,count=0,pipeline,buffers;
 const soften=[],starts=[];
 const tmp=new Float32Array(cage.length);
 // Relajar sólo las bases donde se dobla la tela. Las yemas conservan
 // las posiciones de contacto y la última sección del puño es estable.
 function blend(){
  for(let j=0;j<2;j++){
   tmp.set(cage.subarray(0,count*3));
   for(const [base,ring,weight] of soften)for(let k=0;k<3;k++){
    let avg=0;
    for(let q=0;q<ring.length;q++)avg+=tmp[ring[q]+k];
    cage[base+k]+=weight*(avg/ring.length-tmp[base+k])
   }
  }
 }
 const add=(p,col=0)=>{
  const i=count++;cage[3*i]=p.x*(mirror?-.01:.01);cage[3*i+1]=p.y*.01;cage[3*i+2]=p.z*.01;
  if(initial)palette[col].toArray(colors,3*i);return i
 };
 function stitch(a,b,omit=0){
  if(initial)for(let j=0;j<a.length-omit;j++){
   let k=(j+1)%a.length;faces.push([a[j],a[k],b[k],b[j]])
  }
 }
 function run(buf){
  for(let i=0;i<pipeline.stages.length;i++){pipeline.stages[i].apply(buf,buffers[i]);buf=buffers[i]}
  return buf
 }
 function build(){
  const near=Array.from({length:count},()=>[]);
  for(const face of faces)face.forEach((a,i)=>near[a].push(3*face[(i+1)%face.length]));
  for(let i=0;i<count;i++){
   let part=4;while(part>=0&&starts[part]>i)part--;
   const t=i-starts[part];
   const w=part===4?(t<48?.54:t<60?.16:0):part>=0?(t<8?.48:t<16?.22:0):i>=starts[0]-23?.38:0;
   if(w)soften.push([3*i,near[i],w])
  }
  if(!cache.has(detail))cache.set(detail,topology(count,faces,detail));
  pipeline=cache.get(detail);buffers=pipeline.stages.map(s=>new Float32Array(s.n*3));
  const index=pipeline.idx.slice();
  if(mirror)for(let i=0;i<index.length;i+=3){const j=index[i];index[i]=index[i+1];index[i+1]=j}
  geo.setIndex(index);
  const rgb=run(colors).slice();
  // Marcar los paneles de refuerzo sin añadir capas flotantes.
  for(let i=0;i<rgb.length;i+=3){
   const b=rgb[i+2],g=rgb[i+1];
   const col=b<.100?1:b>.188?5:b<.121?3:0;
   const c=palette[col];
   for(let k=0;k<3;k++)rgb[i+k]=rgb[i+k]*.72+.28*[c.r,c.g,c.b][k];
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  geo.setAttribute('position',new T.BufferAttribute(buffers.at(-1),3).setUsage(T.DynamicDrawUsage));
  initial=false
 }
 // La palma continúa entre los dedos hasta la comisura. Las secciones de
 // cada nudillo se orientan entre las dos falanges, con el dorso más ancho.
 function digit(root,chain,w,width,L){
  const [a,b,c,d]=chain,ab=unit(b,a),bc=unit(c,b),cd=unit(d,c);
  let prev=L,ring=root,U=width.clone();
  const q=new T.Quaternion();
  const row=(p,dir,r,band=0,depth=1)=>{
   q.setFromUnitVectors(prev,dir);U.applyQuaternion(q);prev=dir;
   const B=new T.Vector3().crossVectors(dir,U);
   const next=[];
   for(let j=0;j<8;j++){
    const theta=(j-3)*Math.PI/4,x=Math.cos(theta),y=Math.sin(theta);
    const color=band===2&&y>.12?1:band===1&&y>0?3:band===3&&y>.13?4:j===1?5:0;
    const h=1.107*w*r;
    next.push(add(move(p,U,x*h,B,y*h*depth),color))
   }
   stitch(ring,next);ring=next
  };
  row(lerp(a,b,.339),lerp(L,ab,.693).normalize(),.989,0,1.035);
  row(lerp(a,b,.68),ab,.978,0,1.056);
  row(b,directions(a,b,c),1.006,1,1.084);
  row(lerp(b,c,.42),bc,.957,0,1.021);
  row(lerp(b,c,.75),bc,.936,2);
  row(c,directions(b,c,d),.944,1,1.015);
  row(lerp(c,d,.52),cd,.937,2);row(d,cd,.927,2,.969);
  row(d.clone().addScaledVector(cd,w*.44),cd,.825,2,.931);
  row(d.clone().addScaledVector(cd,w*.77),cd,.58,2,.878);
  row(d.clone().addScaledVector(cd,w*.936),cd,.30,2,.854);
  if(initial)faces.push(ring)
 }
 // La raíz del pulgar abarca desde la muñeca hasta el espacio interdigital.
 // El primer metacarpiano está dentro de la mano. Se modela el relieve tenar
 // junto con la palma y se dejan solo dos falanges por fuera.
 function thumb(root,chain,width,N,L,web){
  const [a,b,c,d]=chain,ab=unit(b,a),bc=unit(c,b),cd=unit(d,c);
  const out=N.clone().add(width).normalize().negate(),U=unit(N,width);
  let last=root,prev=out;
  const turn=new T.Quaternion();
  const circle=(p,dir,r,h)=>{
   U.applyQuaternion(turn.setFromUnitVectors(prev,dir));prev=dir;
   const B=new T.Vector3().crossVectors(dir,U).normalize();
   return root.map((_,j)=>{
    const theta=(j-4.5)*Math.PI/6;
    return move(p,U,r*Math.cos(theta),B,h*Math.sin(theta))
   })
  };
  function join(pts,band=0){
   const ids=pts.map((p,j)=>add(p,band&&Math.cos((j-4.5)*Math.PI/6)<-.3?band:0));
   stitch(last,ids);last=ids
  }
  const knuckle=circle(b,lerp(ab,bc,.47).normalize(),1.963,2.09);
  const joint=circle(c,directions(b,c,d),1.497,1.565);
  const base=root.map(i=>v(cage[i*3]*(mirror?-100:100),cage[i*3+1]*100,cage[i*3+2]*100));
  // Las doce líneas que salen de la palma se ajustan a la primera falange.
  // Los arcos de la cara interna se acortan al montar el pulgar sobre la palma.
  const controls=base.map((p,i)=>{
   const theta=(i-4.5)*Math.PI/6,x=Math.cos(theta),y=Math.sin(theta);
   const span=delta(joint[i],p),len=span.length(),axis=span.normalize();
   const t=delta(knuckle[i],p).dot(axis),d=Math.min(.79,Math.max(.23,t/len));
   const b=knuckle[i].clone().addScaledVector(axis,-t).sub(p);
   b.clampLength(0,.36*len).multiplyScalar(1.71);
   const z=p.clone().addScaledVector(axis,d*len).add(b);
   z.addScaledVector(N,-.72*(.84-.5*x));
   z.addScaledVector(width,-.42*(.68+.38*x));
   z.addScaledVector(L,1.39*Math.min(0,y));
   return z
  });
  for(const t of [.19,.39,.57,.73,.865]){
   const section=base.map((p,i)=>{
    const y=Math.sin((i-4.5)*Math.PI/6);
    const v=lerp(lerp(p,controls[i],t),lerp(controls[i],joint[i],t),t);
    if(y>0)v.lerp(web,.12*y*y*Math.sin(Math.PI*t));
    return v
   });
   join(section)
  }
  join(joint,3);
  join(circle(lerp(c,d,.41),cd,1.425,1.513),1);
  join(circle(lerp(c,d,.89),cd,1.387,1.445),1);
  join(circle(d.clone().addScaledVector(cd,.52),cd,1.207,1.262),1);
  join(circle(d.clone().addScaledVector(cd,1.028),cd,.851,.923),1);
  join(circle(d.clone().addScaledVector(cd,1.31),cd,.435,.48),1);
  if(initial)faces.push(last)
 }
 return function deform(pose){
  const {wrist,digits,gel,keys:caps,arm}=pose;
  count=0;
  const chains=digits.map(c=>c.map(p=>v(...p))),keys=chains.slice(0,4).map(c=>c[0]);
  const center=lerp(keys[1],keys[2],.5),A=v(...wrist);
  const width=unit(keys[3],keys[0]),across=unit(center,A);
  const N=new T.Vector3().crossVectors(width,across).normalize();
  const L=new T.Vector3().crossVectors(N,width).normalize();
  const D=v(...arm).normalize().negate();
  const align=new T.Quaternion().setFromUnitVectors(L,D);
  const W=width.clone().applyQuaternion(align),H=N.clone().applyQuaternion(align);
  const radii=pose.radii||[1.265,1.29,1.218,1.073];
  let last=null,rows=[];
  const factors=[-.145,.065,.31,.562,.795,1];
  for(let j=0;j<factors.length;j++){
   const t=factors[j],p=lerp(A,center,t),w=[3.73,4.26,4.96,5.58,5.48,5.00][j];
   const h=[3.68,3.57,3.48,3.18,2.48,1.60][j];
   const row=[],vol=[],top=[],mids=[];
   const fraction=[1,.73,.31,.09,0,0][j]*(1-.87*(pose.abierta||0));
   const side=lerp(width,W,fraction).normalize(),normal=lerp(N,H,fraction).normalize();
   if(j<2)p.copy(A).addScaledVector(D,t*9.5);
   if(j<3)p.addScaledVector(N,[-.21,.12,.15][j]);
   if(pose.abierta&&j<2){
    p.lerp(A.clone().addScaledVector(L,j===0?-2.44:-.43),pose.abierta)
   }
   for(let k=0;k<=8;k++){
    const x=(k-4)/4;
    let goal=k%2?keys[(k-1)/2]:k===0?keys[0].clone().addScaledVector(width,-radii[0]):k===8?keys[3].clone().addScaledVector(width,radii[3]):lerp(keys[k/2-1],keys[k/2],.5);
    const axis=p.clone().addScaledVector(side,x*w*(1-.046*x*x));
    axis.lerp(goal,[0,0,.034,.117,.47,1][j]);
    const taper=1-(j===5?.235:.425)*x**4-(pose.abierta||0)*.20*x*x;
    const depth=h*taper;
    if(j===5&&k%2===0)axis.addScaledVector(L,-.05);
    const back=axis.clone().addScaledVector(normal,depth+(1-x*x)*[.35,.38,.57,.66,.41,0][j]);
    const inner=axis.clone().addScaledVector(normal,-depth+(1-x*x)*[0,.08,.45,.575,.36,0][j]);
    // Con la mano abierta se conserva el volumen redondeado de la palma.
    if(pose.abierta){
     const profile=pose.abierta*(1-.48*x*x);
     inner.addScaledVector(normal,-profile*[.3,.63,.39,.73,1,.65][j]);
     back.addScaledVector(normal,profile*[.34,.20,.02,.11,.58,.65][j])
    }
    if(j>0&&j<5&&k<4){
     inner.addScaledVector(side,[.04,.46,.84,.335][k]);
     inner.addScaledVector(normal,[.14,-.33,-.18,.07][k]);
    }
    if(j===5){
     const f=Math.min(3,k>>1),g=Math.max(0,(k-1)>>1);
     const bend=lerp(unit(chains[f][1],keys[f]),unit(chains[g][1],keys[g]),.5).dot(N);
     back.addScaledVector(L,-.63*bend);
     inner.addScaledVector(L,1.035*bend);
     if(k%2===0&&k>0&&k<8){
      back.addScaledVector(normal,-.29);inner.addScaledVector(normal,.27)
     }
    }
    top.push(add(back,j===5&&k%2?5:0));
    if(!((j===2||j===3)&&k<2))vol[k]=add(inner,(j===3||j===4)&&k>3&&k<8?3:0);
    else vol[k]=null;
    if(k===0||k===8||j===5&&k%2===0)mids[k]=add(axis.clone().addScaledVector(side,x*(j===5?.10:.39)),0)
   }
   row.push(...top,mids[8],...vol.slice().reverse(),mids[0]);
   if(last)stitch(last,row,j>1&&j<=4?4:0);
   if(initial&&j===0)faces.push(row.slice().reverse());
   if(initial&&j>1&&j<=4)faces.push([last[19],last[0],row[0],row[19]]);
   rows.push({vol,top,mids});last=row
  }
  const {top,vol,mids}=rows[5];
  for(let i=0;i<4;i++){
   const k=i*2;
   if(initial)starts.push(count);
   digit([top[k],top[k+1],top[k+2],mids[k+2],vol[k+2],vol[k+1],vol[k],mids[k]],chains[i],radii[i],width,L);
  }
  const [a,b,c,d]=rows.slice(1,5).map(r=>[r.mids[0],r.vol[0],r.vol[1],r.vol[2]]);
  if(initial)starts.push(count);
  thumb([a[3],a[2],a[1],a[0],b[0],c[0],d[0],d[1],d[2],d[3],c[3],b[3]],chains[4],width,N,L,keys[0]);
  if(initial)build();
  blend();
  const pos=run(cage);
  // Compresión de la tela al coincidir con un mango o una arista.
  if(pose.cilindro!=null){
   const k=pose.cilindro===0?2:0;
   for(let i=0;i<pos.length;i+=3){
    const r=Math.hypot(pos[i+1],pos[i+k]);
    if(r<.01938&&r>.00001){
     const f=.01938/r;pos[i+1]*=f;pos[i+k]*=f
    }
   }
  }
  if(pose.esquina)for(let i=0;i<pos.length;i+=3){
   const d=mirror?-1:1,x=d*pos[i]+.04,z=pos[i+2]-.065;
   // Un bisel de dos milímetros evita una punta de tela en el vértice.
   const shift=-.00016-Math.max(x,z)-.00042*Math.max(0,1-Math.abs(x-z)/.002)**2;
   if(shift>0){pos[i]+=d*shift;pos[i+2]+=shift}
  }
  if(pose.plano){
   const [x,y,z]=pose.plano;
   for(let i=0;i<pos.length;i+=3){
    const depth=pos[i]*x+pos[i+1]*y+pos[i+2]*z;
    if(depth<-.00014){const a=depth+.00014;pos[i]-=a*x;pos[i+1]-=a*y;pos[i+2]-=a*z}
   }
  }
  // La almohadilla de caucho se aplana sobre la superficie dibujada.
  // La esfera usa la misma deformación local que la espuma y las perlas.
  if(gel!=null)for(let j=0;j<pos.length;j+=3){
   const x=pos[j],z=pos[j+2],y=pos[j+1]/(1+.36*gel);
   if(Math.abs(y)>.0375||Math.abs(x)>.046||Math.abs(z)>.046)continue;
   const c=Math.exp(-((y*57)**2)),rx=1+gel*(.196-.676*c),rz=1+gel*(.195-.306*c);
   const d=(x/rx)**2+(z/rz)**2,r=.03725**2-y*y;
   if(d<r&&d>1e-10){
    const k=Math.sqrt(r/d);
    pos[j]*=k;pos[j+2]*=k
   }
  }
  if(caps)for(let j=0;j<pos.length;j+=3){
   const x=Math.abs(pos[j]),z=pos[j+2],y=pos[j+1];
   if(z<.004||x>.0098)continue;
   const key=Math.round((.03225-y)/.0215);
   if(key<0||key>3)continue;
   const edge=Math.max(x,Math.abs(y-(.03225-.0215*key)));
   if(edge<.0098)pos[j+2]=Math.max(z,.01*caps[key]-.0002-Math.max(0,edge-.0077)**2*170)
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
  return mesh
 }
}
