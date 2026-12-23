import {deVivero,patronVivero} from '../personas/ropa.js'
import {cana} from '../personas/calzado.js'
// Costura y movimiento secundario del vestuario de Q-Express.
// Los patrones se toman de las propias filas de vértices de cada prenda.
import * as T from 'three';
import {patron} from './cortes.js';
import {corte} from './uniforme.js';

const V=T.Vector3,C=T.Color, PI=Math.PI,TAU=2*PI, sin=Math.sin, cos=Math.cos;
const sat=x=>Math.max(0,Math.min(1,x)), s=x=>(x=sat(x),x*x*(3-2*x)), mix=(c,d,t)=>new C(c).lerp(new C(d),t), vv=(x,y,z)=>new V(x,y,z);
 const seams=.90,hairMotion=1.62,clothMotion=.97;
 const vtx=(p,i)=>new V().fromBufferAttribute(p,i);
 // Un solo lote por zona. El hilo es un cordón de sección pentagonal con los
 // extremos embutidos. Los puntos cortos se distribuyen por longitud de arco.
 class Traces{
  constructor(){this.points=[];this.axis=[];this.shades=[];this.index=[]}
  cord(path,r,color,stitch=false){
   const a=this.points,q=this.axis,c=this.shades,I=this.index,clr=new C(color),normal=vv(0,1,0),side=new V(),dir=new V();
   if(path.length<2)return;
   for(let i=0;i<path.length;i++){
    const p=path[i],start=a.length/3;
    dir.subVectors(path[Math.min(i+1,path.length-1)],path[Math.max(0,i-1)]).normalize();
    if(Math.abs(normal.dot(dir))>.97)normal.set(0,0,1);
    side.crossVectors(dir,normal).normalize();normal.crossVectors(side,dir).normalize();
    for(let j=0;j<5;j++){
     const th=TAU*j/5,rad=r*(stitch&&(i===0||i===path.length-1)?.46:1),k=cos(th)*rad,f=sin(th)*rad;
     a.push(p.x,p.y,p.z);q.push(normal.x*k+side.x*f,normal.y*k+side.y*f,normal.z*k+side.z*f);c.push(clr.r,clr.g,clr.b);
     if(i){const u=start+j,v=start+(j+1)%5;I.push(u-5,v-5,u,v-5,v,u)}
    }
   }
  }
  thread(path,r,color,pitch=.017){
   const curve=new T.CurvePath();for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(path[i-1],path[i]));
   const n=Math.max(1,Math.round(curve.getLength()/pitch));
   for(let k=0;k<n;k++)this.cord([.13,.48,.85].map(v=>curve.getPoint((k+v)/n)),r,color,true)
  }
  bake(parent,name,kind='fabric'){
   if(!this.points.length)return;
   const g=new T.BufferGeometry(),a=new Float32Array(this.points),d=new Float32Array(this.axis),p=new T.BufferAttribute(new Float32Array(a.length),3);
   g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(this.shades,3));g.setIndex(this.index);
   const m=install(parent,g,name,kind);
   for(let i=0;i<a.length;i++)p.array[i]=a[i]+(.17+.83*seams)*d[i];
   g.computeVertexNormals();return m
  }
 }
 const threadMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
 function install(parent,g,name,kind){
  const m=new T.Mesh(g,threadMaterial);
  m.name=name;m.userData.kind=kind;m.userData.tailored=true;m.frustumCulled=false;
  parent.add(m);return m
 }
 // Interpolación sobre la superficie original, incluidas las curvas del cuello y hombro.
 function pattern(obj,offset,count,rows,open=false){
  const attr=obj.geometry.attributes.position,row=count+(+open);
  function point(i,j){return vtx(attr,offset+((i%row)+row)%row+Math.min(rows,j)*row)}
  return function(u,v,raise=.001){
   const h=sat(v)*rows,k=Math.floor(h),a=sat(u)*count,i=Math.floor(a);
   const p=point(i,k).lerp(point(i+1,k),a-i).lerp(point(i,k+1).lerp(point(i+1,k+1),a-i),h-k);
   if(raise){const n=vv(p.x,0,p.z).normalize();p.addScaledVector(n,raise)}
   return p
  }
 }
 const sample=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 function tailor(profile,spec,body,custom){
  const staff=!!profile.oficio, spec0=custom&&profile.base===0, spec1=custom&&profile.base===1;
  const open=spec1||!custom&&!staff&&/^(chaqueta|camisa|chaleco|sastre|motera|peto)$/.test(spec.prenda);
  const g=staff?pattern(body,424,38,15):spec0?pattern(body,0,44,30):spec1?pattern(body,1576,60,36,true):pattern(body,640,40,30,open);
  const front=(u,v,h)=>g(staff?.5+u:u<0?1+u:u,v,h);
  const c=staff?(profile.variante===10?'#12635c':'#174750'):profile.colores.coat;
  const thread=mix(c,'#fff1c6',spec.oscura?.138:.235),tonal=mix(c,'#fff5e1',.112),edge=mix(c,'#100f24',.48);
  const belt=new Traces(), low=staff?.171:spec0?.164:spec1?.093:.137;
  // Dobladillo pespunteado y canesú a la espalda.
  belt.thread(sample(64,t=>g(t,low,.0018)),.00192,thread,.017);
  const rear=(u,v,h)=>g(staff?(u<.5?u+.5:u-.5):u,v,h);
  const yoke=(t,w)=>rear(.31+.38*t,(staff?.64:.66)-.073*sin(t*PI)+w,.0016);
  belt.cord(sample(32,t=>yoke(t,0)),.0026,edge);
  belt.thread(sample(32,t=>yoke(t,.018)),.00172,tonal,.015);
  for(const side of [-1,1]){
   const seam=(t,u)=>front(side*((open?.177:.196)+.008*sin(PI*t)+u),low+t*(.68-low),.0017);
   belt.cord(sample(19,t=>seam(t,0)),.00224,edge);
   belt.thread(sample(19,t=>seam(t,.006)),.00168,tonal);
   if(open){
    belt.thread(sample(25,t=>front(side*.018,.087+t*.49,.002)),.00183,thread,.0145)
   }else if(staff&&spec.tipo!=='delantal'&&spec.tipo!=='jardinera'){
    const from=spec.tipo==='polo'?.565:.17;
    belt.thread(sample(16,t=>front(side*.014,from+t*(.774-from),.002)),.00164,tonal,.014)
   }
  }
  // Ribete decorativo sobre el delantal. El bolsillo conserva su sitio y color.
  if(spec.tipo==='delantal'){
   const onPocket=(u,v)=>front(u,.27+v,.023);
   belt.thread(sample(18,t=>onPocket((t-.5)*.159,0)),.00155,'#e2bb84',.014)
  }
  return belt.bake(body.parent,'Pespuntes de la prenda')
 }
 function footwear(foot,profile,spec,custom,side){
  const staff=!!profile.oficio,base=staff?182:custom?196:168;
  const shape=pattern(foot,base,staff?26:custom?28:24,staff?4:6);
  const laces=new Traces(),eyelets=new Traces(),welt=new Traces();
  const shoe=staff?'W':custom?'V':spec.pie;
  const dark=staff||shoe==='B'||spec.oscura,lib=profile.variante===10;
  const metal=lib?'#dba262':dark?'#a6b7be':'#b4986a';
  const sole=lib?'#865236':staff?'#273c4b':shoe==='B'?'#241e29':shoe==='M'?'#543320':'#b59e86';
  const tone=mix(sole,'#ffdfad',dark?.35:.62);
  // Cinta de la suela. Se sigue la puntera levantada, no un óvalo plano.
  welt.cord(sample(48,u=>shape(u,.31,.001)),.00216,sole);
  welt.thread(sample(48,u=>shape(u,.575,.001)),.00175,tone,.013);
  if(!['S','M','L'].includes(shoe)){
   const rowCount=staff||custom?4:shoe==='B'?6:shoe==='H'?5:shoe==='T'?4:3;
   const upper=pattern(foot,staff?312:custom?392:336,staff?26:custom?28:24,custom||staff?10:8);
   const hat=staff||custom||'HVT'.includes(shoe),capAt=staff?780:custom?896:870;
   const first=staff?1051:custom?1241:({B:942,R:1040,H:1215,V:1215,T:1117})[shoe];
   const geom=foot.geometry,clr=geom.attributes.color;
   const lacesEnd=first+(custom?49:42)*rowCount;
   // Retirar las antiguas piezas solo en este modelo. No altera la malla de referencia.
   const ids=geom.index.array.filter(i=>!(hat&&i>=capAt&&i<capAt+(custom?345:247))&&!(i>=first&&i<lacesEnd));
   geom.setIndex(new T.BufferAttribute(ids,1));
   const face=(u,t,h=0)=>{
    const v=upper(u<0?1+u:u,t,.0001),t0=upper(u<0?1+u:u,t-.014,0),t1=upper(u<0?1+u:u,t+.014,0);
    const dir=t1.sub(t0).normalize();
    return v.addScaledVector(vv(0,-dir.z,dir.y),h)
   };
   const min=staff?.421:custom?.37:.465, max=staff?.733:custom?.772:shoe==='B'?.893:shoe==='H'?.864:shoe==='T'?.834:.804;
   const distances=[0];
   let prev=face(.068,min);
   for(let k=1;k<=40;k++){const pt=face(.068,min+(max-min)*k/40);distances.push(distances[k-1]+pt.distanceTo(prev));prev=pt}
   const each=i=>{
    const dist=i/(rowCount-1)*distances[40];let j=1;
    while(j<40&&dist>distances[j])j++;
    return min+(max-min)*(j-1+(dist-distances[j-1])/(distances[j]-distances[j-1]))/40
   };
   const anchor=(side,i,height)=>face(side*.068,each(i),height);
   if(hat){
    // Puntera cosida sobre la horma, incluidos los laterales. Pequeño abombado.
    const a=[],ind=[],colors=[],color=new C().fromBufferAttribute(clr,capAt);
    const cap=(u,t)=>{
      const h=(1-u*u),v=.039+t*(.18+(min-.284)*h),p=face(.176*u,v,.0038+.006*sin(PI*t)*h);
      p.x+=u*.0038;p.z+=.0034*h;return p
    };
    for(let i=0;i<=7;i++)for(let j=0;j<=18;j++){
      const p=cap((j-9)/9,i/7),shade=.83+.17*sin(Math.PI*.6*i/7);
      a.push(p.x,p.y,p.z);colors.push(color.r*shade,color.g*shade,color.b*shade);
      if(i&&j){let n=i*19+j;ind.push(n-20,n-19,n-1,n-1,n-19,n)}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ind);g.computeVertexNormals();
    install(foot.parent,g,'Puntera','rubber');welt.cord(sample(24,u=>cap(u*2-1,1)),.00263,color);
    welt.thread(sample(24,u=>cap(u*2-1,.821)),.00147,mix(color,tone,.66),.013)
   }
   for(let t of [-1,1]){
    const axis=(k,d=.0025)=>anchor(t,k,d);
    laces.cord(sample(16,k=>axis(k*(rowCount-1.0),.00063)),.0084,mix(profile.oficio?lib?'#9c5d46':'#293b49':profile.colores.shoe,sole,.36));
    for(let i=0;i<rowCount;i++){
     const center=axis(i,.0081);
     const across=face(t*.068+.015,each(i)).sub(face(t*.068-.015,each(i))).normalize(),up=axis(i+.17).sub(axis(i-.17)).normalize();
     eyelets.cord(sample(10,p=>center.clone().addScaledVector(across,.0071*cos(p*TAU)).addScaledVector(up,.0071*sin(p*TAU))),.00204,metal)
    }
   }
   // Cordones cruzados. Los centros de cada curva se apoyan en la lengüeta.
   const string=new C().fromBufferAttribute(clr,first+(staff?42:0));
   for(let i=1;i<rowCount;i++)for(let sign of [-1,1]){
    const top=sign*(i%2?1:-1)>0;
    laces.cord(sample(10,t=>face(.068*sign*(t*2-1),each(i-1+t),.0101+sin(t*PI)*(top?.005:-.002))),.00374,string)
   }
   laces.cord(sample(9,t=>face((t*2-1)*.068,min,.010)),.00366,string);
   if(staff)laces.cord(sample(9,t=>face((t*2-1)*.068,max,.010)),.00388,new C().fromBufferAttribute(clr,first));
   for(let k of [1,-1]){
    const flank=(u,v)=>upper(k===1?u:1-u,v,.0016);
    welt.thread(sample(21,t=>flank(.292+.068*t,.098+.676*t)),.0015,tone,.0127)
   }
   // Trabilla en el talón, cosida por los dos extremos.
   const back=upper(.5,.89,0), sz=shoe==='B'?.009:.0068;
   const tab=[back.clone().add(vv(0,-.018,.006)),back.clone().add(vv(0,.005,-.014)),back.clone().add(vv(0,.024,-.013)),back.clone().add(vv(0,.03,.002)),back.clone().add(vv(0,.014,.013)),back.clone().add(vv(0,-.003,.018))];
   laces.cord(new T.CatmullRomCurve3(tab).getPoints(14),sz,lib?'#ffc48a':staff?'#ffba39':profile.colores.rib);
  }
  laces.bake(foot.parent,'Cordones y trabilla','fabric');eyelets.bake(foot.parent,'Ojales','metal');
  return welt.bake(foot.parent,'Costura de suela y talón','leather')
 }
 // Alinear la última vuelta del pantalón con la caña al levantar el pie.
 // Se trabaja en coordenadas del tobillo para evitar cortes al correr.
 function cuffFor(leg,ankle,profile,spec,custom){
  if(!custom&&!profile.oficio&&'SCI'.includes(spec.pierna))return null;
  const p=leg.geometry.attributes.position,arr=p.array,count=p.count/20;
  const hem=profile.oficio?count-4:custom?18:16,cap=deVivero(profile)?cana(profile):profile.oficio?.078:custom?.049:({B:.134,H:.106,M:.031,T:.075,R:.067,L:.041,S:.029,V:.051})[spec.pie]||.051;
  const v=new V(),center=new V(),target=new V(),sin20=Array.from({length:20},(_,i)=>sin(TAU*i/20)),cos20=Array.from({length:20},(_,i)=>cos(TAU*i/20));
  function middle(row){
   center.set(0,0,0);
   for(let i=0;i<20;i+=5)center.add(v.fromArray(arr,(row*20+i)*3));
   return center.multiplyScalar(.25).sub(ankle.position).length()
  }
  const shift=new V();
  return ()=>{
   const y0=middle(hem),desired=Math.max(y0,cap+.006);
   const tilt=Math.atan2(center.z,center.y)-ankle.rotation.x;
   // El pie libre acompaña a la tibia únicamente una vez despegado del suelo.
   ankle.rotation.x+=Math.min(.169,Math.max(0,tilt*.33))*s((ankle.position.y-.172)/.045);
   shift.set(0,desired,0).applyQuaternion(ankle.quaternion).sub(center);
   for(let row=Math.max(4,hem-15);row<count;row++){
    const y=middle(row),weight=sat((.317-y)/(.317-y0));
    if(weight<.001)continue;
    center.add(ankle.position);
    const align=.965*s(1-(y-y0)/.128),move=weight*(row===count-1?0:.94);
    for(let j=0;j<20;j++){
     const i=(row*20+j)*3,r=v.fromArray(arr,i).distanceTo(center)*(row===count-1?.91:1);
     target.set(r*sin20[j],0,-r*cos20[j]*1.03).applyQuaternion(ankle.quaternion).add(center);
     v.lerp(target,align).addScaledVector(shift,move).toArray(arr,i)
    }
   }
   p.needsUpdate=true
  }
 }
 // Bocamanga. La costura sigue dos anillos contiguos de la manga.
 function sleeveDetail(mesh,profile,spec,custom,side){
  if(!profile.oficio&&!custom&&spec.largo===0)return;
  const attr=mesh.geometry.attributes,pos=attr.position.array,nrm=attr.normal.array;
  const staff=!!profile.oficio,lib=profile.variante===10;
  let start;
  if(custom)start=20;
  else if(staff)start=lib?9:spec.manga==='corta'?16:spec.manga==='vuelta'?14:23;
  else{
   const stop=spec.largo-(spec.largo>.7?.078:.043);
   start=3+[.109,.19,.273,.39,.465,.498,.55,.617,.699,.787,.85].filter(t=>t<stop-.014).length
  }
  start=Math.min(start,pos.length/60-2);
  const color=mix(lib?'#ffd8a5':staff?'#20505b':profile.colores.rib,'#fff4d5',lib?.47:spec.oscura?.145:.22);
  const g=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array(20*2*6*3),3),n=new T.BufferAttribute(new Float32Array(v.array.length),3);
  const colors=new Float32Array(v.array.length),idx=[];
  for(let j=0;j<40;j++){
   let a=6*j;
   for(let k=0;k<6;k++)color.toArray(colors,(a+k)*3);
   for(let k=0;k<2;k++)idx.push(a+k,a+k+3,a+k+1,a+k+1,a+k+3,a+k+4)
  }
  g.setIndex(idx);g.setAttribute('position',v);g.setAttribute('normal',n);g.setAttribute('color',new T.BufferAttribute(colors,3));
  const stitch=install(mesh.parent,g,'Pespunte de manga'+side,'fabric');
  return (seams,fold)=>{
   stitch.visible=seams>.005;
   const run=60*start;
   if(fold!==0){
    for(let j=0;j<20;j++){
     const a=run+3*j,b=a+60,amount=fold*(.54+.46*cos(j*.94248+side))*.0029;
     for(let k=0;k<3;k++){pos[a+k]+=nrm[a+k]*amount;pos[b+k]+=nrm[b+k]*amount*.48}
    }
    attr.position.needsUpdate=true
   }
   if(!stitch.visible)return;
   const len=Math.hypot(pos[run]-pos[run+60],pos[run+1]-pos[run+61],pos[run+2]-pos[run+62]);
   const width=Math.min(.28,.00167*seams/Math.max(.004,len));
   let ix=0;
   for(let i=0;i<40;i++)for(let along=0;along<2;along++)for(let w=-1;w<=1;w++){
    const t=(i%2)*.5+.071+along*.35,r=.57+w*width,h=.00053+(w===0?.00193*seams:0);
    const j=run+3*(i>>1),k=run+3*((1+(i>>1))%20);
    for(let m=0;m<3;m++){
     const a=j+m,b=k+m;
     const nm=(1-r)*(nrm[a]*(1-t)+nrm[b]*t)+r*(nrm[a+60]*(1-t)+nrm[b+60]*t);
     n.array[ix]=nm;v.array[ix++]=(1-r)*(pos[a]*(1-t)+pos[b]*t)+r*(pos[a+60]*(1-t)+pos[b+60]*t)+nm*h
    }
   }
   v.needsUpdate=n.needsUpdate=true
  }
 }
 // Pespunte de la costura exterior. Guardamos pesos sobre los aros de la manga
 // o del pantalón para que acompañe a los codos y rodillas incluso al doblarse.
 function trouserSeam(leg,profile,spec,custom,side){
  const staff=!!profile.oficio,short=!staff&&!custom&&'SCI'.includes(spec.pierna);
  const col=mix(staff?spec.pantalon:profile.colores.jeans,'#ffdb9a',.28),p=leg.geometry.attributes.position;
  const ids=[],rel=[],colors=[],indices=[],row=20,slot=side===1?5:15;
  const count=p.count/row,high=short?5:staff?count-6:custom?count-5:14;
  const cv=leg.userData.filas?.slice(2)??(custom?[.024,.112,.231,.346,.405,.459,.489,.521,.56,.665,.741,.794,.845,.866,.875,.881,.925,.93]:staff?[.024,.112,.231,.346,.404,.406,.44,.482,.523,.572,.604,.607,.679,...(profile.variante===10?[]:[.711,.713,.74,.742,.757,.759]),.798,.843,.868,.877,.925]:short?[.024,.109,({S:.315,C:.464,I:.226}[spec.pierna]-.043),.34]:[.024,.109,.214,.328,.409,.471,.504,.556,.661,.742,.856,.858,.864,.89,.897]);
  for(let j=3;j<Math.min(count-1,high);j++){
   const length=(cv[j-1]||0)-(cv[j-2]||0);
   if(length<.012||j>=cv.length+2)continue;
   const n=Math.max(1,Math.round(length*39));
   for(let k=0;k<n;k++){
    const a=ids.length;
    for(let y of [.13,.83])for(let x of [-1,0,1]){
     ids.push((j*row+slot)*3);rel.push((k+y)/n,side*.073+x*.076,x===0?1:0);colors.push(col.r,col.g,col.b)
    }
    for(let t=0;t<2;t++){
     const b=a+t;indices.push(b,b+1,b+3,b+1,b+4,b+3)
    }
   }
  }
  const g=new T.BufferGeometry(),q=new T.BufferAttribute(new Float32Array(ids.length*3),3),normal=new T.BufferAttribute(new Float32Array(ids.length*3),3);
  g.setAttribute('position',q);g.setAttribute('normal',normal);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
  const m=install(leg.parent,g,'Pespunte de pantalón'+side,'denim');
  return function(strength){
   m.visible=strength>.005;if(!m.visible)return;
   const v=p.array,n=leg.geometry.attributes.normal.array;
   for(let j=0;j<ids.length;j++){
    const b=j*3,t=rel[b],x=rel[b+1]*strength,raise=.00075+rel[b+2]*strength*.00164;
    for(let k=0;k<3;k++){
     const r=ids[j]+k,d=r+60,nn=n[r]+(n[d]-n[r])*t;
     q.array[b+k]=v[r]+(v[d]-v[r])*t+((v[r+3]-v[r-3])*(1-t)+(v[d+3]-v[d-3])*t)*x*.5+nn*raise;normal.array[b+k]=nn
    }
   }
   q.needsUpdate=normal.needsUpdate=true
  }
 }
 // Máscaras locales. Se escriben posiciones a partir de los vértices originales
 // en cada fotograma, sin acumular deformación ni recalcular la topología.
 function softMask(mesh,start,hair){
  const p=mesh.geometry.attributes.position,base=p.array.slice(),ids=[],weights=[];
  for(let i=start*3;i<base.length;i+=3){
   const x=base[i],y=base[i+1],z=base[i+2];
   if(hair){
    // Evitar la cara, patillas y barba. Solo los extremos se separan de la raíz.
    const outline=s((Math.abs(x)-.155)/.052)+s((-z-.112)/.05);
    const tail=s((.103-y)/.327)*Math.min(1,outline),fringe=s((z-.171)/.061)*s((y-.029)/.055)*s((.235-y)/.156);
    const w=tail+.38*fringe+.28*s((y-.185)/.119);
    if(w>.002){ids.push(i);weights.push(w,w*(x*4.5),w*(z>0?1:-1))}
   }else{
    const hem=s((.305-y)/.255)*s((Math.hypot(x,z)-.06)/.061);
    const line=s((z-.16)/.015)*s((y-.199)/.066)*s((.44-y)/.14)*(1-s((Math.abs(x)-.06)/.029));
    const w=hem+.65*line;
    if(w>.002){ids.push(i);weights.push(w,w*x*4,Math.sin(x*31+z*23+y*5)*w)}
   }
  }
  return function(sway,lift,drag){
   const a=p.array;
   for(let k=0;k<ids.length;k++){
    const i=ids[k],j=k*3,w=weights[j],x=weights[j+1],z=weights[j+2];
    a[i]=base[i]+sway*w+(hair?-.12*x*drag:.21*z*lift);
    a[i+1]=base[i+1]+lift*w+sway*.29*x+(hair?.11*z*drag:.25*z*lift);
    a[i+2]=base[i+2]+drag*w-.28*sway*x+(hair?.26*lift*z:.48*z*drag)
   }
   p.needsUpdate=true
  }
 }
 // Oscilador amortiguado integrado de forma analítica. El coste es independiente
 // de la velocidad de reproducción. Los saltos de la línea de tiempo lo reinician.
 function spring(freq,damping){
  let x=0,v=0;const w=freq*Math.sqrt(1-damping*damping),b=damping*freq;
  return function(target,dt,reset){
   if(reset){x=target;v=0;return x}
   const a=x-target,c=(v+b*a)/w,decay=Math.exp(-b*dt),cc=cos(w*dt),ss=sin(w*dt);
   x=target+decay*(a*cc+c*ss);v=-b*(x-target)+decay*w*(c*cc-a*ss);return x
  }
 }
export function detalles(root,profile){
  const torso=root.getObjectByName('Torso'),neck=root.getObjectByName('Cuello');
  const hood=torso.getObjectByName('Capucha'),tails=[],legs=[],cuffs=[],sleeves=[];
  let hem,locks,stitches;
  // Los índices del patrón son los de la prenda a resolución completa.
  // A distancia animamos los mechones y la capucha sin generar nuevos vértices.
  if(!profile.medio&&!profile.lejano){
   const jardin=deVivero(profile)
   const spec=jardin?patronVivero(profile):profile.oficio?corte({perfil:profile}):patron({perfil:profile});
   const custom=!profile.oficio&&profile.base<2&&!profile.variante;
   const body=profile.oficio?root.getObjectByName('Torso_malla'):torso.children.find(o=>/^Prenda_|^Chaqueta$/.test(o.name)).children.find(o=>o.isMesh);
   const head=root.getObjectByName('Cabeza_malla');
   if(!jardin)hem=softMask(body,profile.oficio?424:custom?0:640,false);
   locks=softMask(head,3234,true);
   if(!jardin)stitches=softMask(tailor(profile,spec,body,custom),0,false);
   for(let side of [-1,1]){
    const foot=root.getObjectByName((profile.oficio?'Tobillo':'Zapatilla')+side+'_malla');
    if(!jardin)footwear(foot,profile,spec,custom,side);
    const leg=root.getObjectByName('Pantalón'+side),cuff=cuffFor(leg,root.getObjectByName('Tobillo'+side),profile,spec,custom);
    if(cuff)cuffs.push(cuff);
    const sleeve=!jardin&&sleeveDetail(root.getObjectByName('Manga'+side),profile,spec,custom,side);
    if(sleeve)sleeves.push(sleeve);
    legs.push(trouserSeam(leg,profile,spec,custom,side))
   }
  }
  root.getObjectByName('Cabeza').children.forEach(m=>{
   if(m.isGroup&&/^(Coleta|Rodete|Trenza|Mechón|Moño)/.test(m.name))tails.push([m,/^Coleta|^Trenza/.test(m.name)?1.16:/^Moño|^Rodete/.test(m.name)?.58:.91])
  });
  if(!hem&&!tails.length&&!hood&&!legs.length)return;
  // Varias personas pueden compartir la misma malla durante un fotograma.
  // Cada una conserva la velocidad de sus propios resortes.
  const estados=new WeakMap();
  return function(time,identidad,walk,load,phase){
   let h=estados.get(identidad);
   if(!h){
    h={lateral:spring(10,.47),vertical:spring(14,.56),twist:spring(12,.51),belt:spring(13,.54),lift:spring(17,.57)};
    estados.set(identidad,h)
   }
   const {lateral,vertical,twist,belt,lift,oldTime}=h;
   for(const fit of cuffs)fit();
   for(const update of legs)update(seams);
   const elapsed=oldTime==null?0:time-oldTime,reset=oldTime==null||elapsed<0||elapsed>.19;
   h.oldTime=time;
   const dt=reset?0:Math.min(elapsed,.15);
   const shift=torso.position.x+.17*neck.rotation.z+.065*neck.rotation.y,
    bob=torso.position.y-.795+.14*neck.rotation.x,turn=.53*torso.rotation.y+neck.rotation.y;
   const lagX=lateral(shift,dt,reset)-shift,lagY=vertical(bob,dt,reset)-bob,lagZ=twist(turn,dt,reset)-turn;
   const hair=hairMotion,cloth=clothMotion*(1-.33*load);
   const x=hair*.036*Math.tanh(12*lagX+2.86*lagZ+.096*walk*sin(phase-.87)+.056*sin(time*2.11)),
     y=hair*.019*Math.tanh(26*lagY+.124*walk*sin(2*phase+.4)),z=hair*.019*Math.tanh(1.6*lagZ+.276*walk*cos(phase*.999)-lagY*10);
   locks?.(x,y,z);
   for(const [tail,length] of tails){
    tail.rotation.z=tail.rotation.z*hair*.54+x*8.12*length;
    tail.rotation.x=tail.rotation.x*hair*.44+length*(-5.6*z+2.8*y);
    tail.rotation.y=length*2*x
   }
   if(!hood&&!hem)return;
   const tx=torso.position.x+.083*torso.rotation.y,dy=torso.position.y-.794;
   const sx=.013*cloth*Math.tanh((belt(tx,dt,reset)-tx)*32+.19*walk*sin(phase-.6)),
    sy=.009*cloth*Math.tanh((lift(dy,dt,reset)-dy)*51+.14*walk*cos(2*phase-.71)),
    sz=cloth*(.0027*walk*sin(phase-.61)+.00126*sin(time*2.63))-.31*sy;
   for(const sleeve of sleeves)sleeve(seams,(sx*.61+sy)*75);
   hem?.(sx,sy,sz);stitches?.(sx,sy,sz);
   if(hood){hood.rotation.x=.34+sy*7;hood.rotation.z=sx*6.1}
  }
}
