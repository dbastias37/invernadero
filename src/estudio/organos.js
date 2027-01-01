import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,azar} from './malla.js'
export const oro=2.39996323
export const tira=(n,pt)=>Array.from({length:n+1},(_,i)=>pt(i/n))
// Interpolar en la poligonal dibujada, no en su curva ideal: ambos lados de
// una bifurcación deben seguir coincidiendo al cambiar la densidad de puntos.
export function sobreEje(path,u){
 const x=min(1,max(0,u))*(path.length-1),i=min(path.length-2,Math.floor(x))
 return path[i].clone().lerp(path[i+1],x-i)
}
export function eje(n,fn){
 const path=tira(n,fn)
 const at=u=>sobreEje(path,u)
 at.path=path
 return at
}
// Nexo interior de la semilla entre el embrión y la salida de la radícula.
export function embrion(m,base,centro,radio){
 if(!base||radio<=0||base.distanceToSquared(centro)<1e-18)return
 m.tallo([base,centro],radio,0xf2ddaa,radio*1.28,8)
 m.huevo(centro,radio*1.36,radio*1.4,radio*1.36,0xead5a2,9)
}
export function lamina(b,m,p,a,L,W,E,B,c,tipo,vein){
 if(L<.0001)return
 const inicioHoja=m.pos.length/3
 const d=polar(a),side=polar(a+PI/2),mini=['petalo','caliz','cot','fino'].includes(tipo)
 const compuesta=b.recorrido&&m.lod===1&&(tipo==='cilantro'||tipo==='foliolo')
 const V=vein||tinta(c,0xd1e58d,.5),N=compuesta||mini?7:[26,16,9][m.lod],K=compuesta||mini?2:[5,3,2][m.lod]
 const plegado=tipo==='col'||tipo==='radicchio'
 const point=(u,k)=>{
  let w=max(0,sin(PI*u))**.69,h=0,ondula=sin(9*PI*u+a+k*1.73)
  if(plegado){w=w**.76*(.64+.74*u);h=.31*k*k+.054*ondula}
  if(tipo==='espinaca'){w*=1.19-.49*u+.45*Math.exp(-((u-.19)**2)/.006);h=.089*k*k+(b.variante?.105:.022)*ondula*cos(8*k)}
  if(tipo==='rucula')w*=.56+.53*u+(.36+.12*b.variante)*sin(PI*9*u)*curva(1-u,.17,.39)
  if(tipo==='escarola'){w*=.26+1.37*u+(b.variante?.35:.1)*ondula;h=(.23+b.variante*.27)*ondula*k*k}
  if(tipo==='cilantro'){w*=.35+1.19*u+.21*cos(6*u*PI);h=.067*k*k}
  if(tipo==='foliolo'){w*=.66+u*.68+.19*cos(7*u*PI)+.09*ondula;h=.15*k*k+.11*b.variante*ondula}
  if(tipo==='basil'){h=-.27*k*k+.06*ondula;w*=1.18-.45*u+.041*ondula}
  if(tipo==='berenjena')w*=1.21-.56*u+.119*ondula
  if(tipo==='cinta'){w=w**.48*(1.26-u*.9);h=.44*Math.abs(k)}
  if(tipo==='vaina')h=.14*k*k+.055*ondula
  if(tipo==='petalo'){w*=.54+u;h=.14*k*k}
  let A=E-b.estres*(mini?.06:.41),F=B+b.estres*.29
  let dx=Math.abs(F)<.001?u*cos(A):(sin(A+F*u)-sin(A))/F
  let dy=Math.abs(F)<.001?u*sin(A):(cos(A)-cos(A+F*u))/F
  let lift=W*w*(h+.066*k*sin(a+u*3))
  return offset(p,d,L*dx-sin(A+F*u)*lift,side,W*w*k,y,L*dy+cos(A+F*u)*lift)
 }
 const mancha=tipo==='petalo'&&m.piel?.clave==='F032'
 m.banda(N,2*K+1,(u,_,k)=>{
  const r=k/K-1,color=tinta(c,mini?0xffe8ba:0xe7e69d,.04+.096*u+.05*r*r)
  if(mancha)color.lerp(tinta(0xa59b16,0xd9c04c,u),max(0,1-((u-.4)*5)**2-r*r*2))
  m.punto(point(u,r),color,.78+.18*u+.04*cos(k+a))
 },false)
 if(tipo==='petalo'&&!b.esHoja)m.floral()
 const mapa=(!mini||tipo==='fino'||b.esHoja)&&m.limbo(b.idHoja??a,'plana',b.expansionHoja)
 if(!mapa&&!mini&&!compuesta){
  const grosor=min(.0025,W*(plegado?.063:.043))
  const nervio=eje(N,u=>point(u,0))
  m.tallo(nervio.path,grosor,V,grosor*.06,5)
  if((m.lod===0||m.lod===1&&W>.016)&&tipo!=='cinta')for(let k=1;k<=5;k++)for(let z of [-1,1]){
   let u=k*.136
   const ramal=tira(5,s=>point(u+.18*s,z*s*.91))
   ramal[0]=nervio(u)
   m.tallo(ramal,grosor*.34,V,min(.000024,grosor*.1),4)
  }
 }
 if(!['petalo','caliz','cot'].includes(tipo))m.foliar(inicioHoja,a)
}
export function semilla20(b,o,ap){
 const {m,e,j,r,variante}=b,[h,w,d]=e.mm.map(x=>x*.0005*(b.cubierta??1))
 const all=j>=9&&j<=11,api=j>=5&&j<=7,aji=j>=12&&j<=15,leg=j>=16
 const col=[0xb59464,0x643c28,0xa16838,0x967450,0xac8452,0xcca564,0x836035,0x766444,0x302d29,0x242323,0x262120,0x211e1c,0xefdb93,0xe8d091,0x241d19,0xd5b269,variante?0x4a282d:0xe4c394,0x9ca75d,0xbe995d,variante?0x27201d:0xdac77c][j]
 const P=(u,a,s)=>{
  let R=max(0,sin(PI*u))**(j===3||j===4?.3:leg?.44:.54),k=1
  if(all||j===0)k+=.12*sin(a*3+u*5)+.051*cos(a*5-u)+.029*sin(53*u+4*a)
  if(api||j===3||j===4)k+=.072*cos(a*(api?10:5)+u*.5)
  if(aji)k+=.045*sin(a*5+u*4)+(j===14?.06:.017)*sin(42*u+5*a)
  if(j===3||j===4)k*=.59+.61*u
  const bend=(j===16?.45:aji?.23:j===6?.21:0)*sin(PI*u)
  return offset(o,v(1,0,0),w*(R*k*cos(a)+bend),y,h*(2*u-1),v(0,0,1),d*R*k*sin(a)+s*w*.55*ap*(1-u)**2)
 }
 const N=[48,24,14][m.lod],K=[41,21,11][m.lod]
 for(let s of [-1,1])m.banda(N,K,(u,_,k,n)=>{
  const a=PI*k/(K-1)*s
  const pat=api?.22+.21*cos(a*10+u*.5):all?.034:.055
  m.punto(P(u,a,s),tinta(col,0xffdfae,pat+.075*r('s'+n+':'+k)),.82+.16*u)
 },false)
 if(ap){
  m.huevo(offset(o,y,-.43*h),w*.51*ap,h*.48*ap,d*.61*ap,0xeedea6,11)
  embrion(m,b.anclajeSemilla,o,min(h,w,d)*.39*ap)
 }
 // Relieve de las costillas y líneas de sutura sobre la superficie real.
 if(m.lod===0){
  let count=api?10:j===3||j===4?5:all?3:1
  for(let n=0;n<count;n++){
   const a=tau*n/count
   const borde=tira(24,k=>{
    const u=.07+.84*k,A=a-(api?.05:j===3||j===4?.1:all?.016:0)*u
    return P(u,A,sin(A)<0?-1:1)
   })
   const w0=min(w,d)*(api?.043:all?.037:.028)
   m.tallo(borde,w0,tinta(col,api?0xe4be7d:0x563923,.34),w0*.76,4)
  }
 }
 if(leg||aji){
  const c=P(.46,PI,1)
  m.huevo(c,w*.13,h*(leg?.27:.14),d*.28,j===18||j===19&&!variante?0x40251b:0xf7e4ae,15)
  m.huevo(offset(c,v(1,0,0),-w*.12),w*.04,h*.155,d*.077,0x8a5937,10)
 }
 if(j===3||j===4)for(let i=0;i<15;i++){
  const a=tau*i/15;m.tallo([P(.964,a,1),offset(o,y,h*1.11,polar(a),w*.74)],w*.058,0xd4ae70,w*.019)
 }
}
export function raices20(b){
 const {m,t,j,r}=b,all=j>=9&&j<=11,leg=j>=16
 const u=curva(t,.15,1.88),L=(.031+.054*curva(t,1.6,3.5)+[.093,.138,.089,.157,.11,.09,.15,.114,.111,.063,.062,.091,.161,.19,.197,.162,.152,.149,.18,.17][j]*curva(t,3,6.6))*u
 if(!u)return
 const P=eje(22,k=>v(.024*L*sin(7*k),-L*k,.012*L*sin(10*k)))
 const R=u*(.00041+.002*curva(t,2,5))
 m.tallo(P.path,R,0xe4ca94,min(R*.16,.000045))
 m.huevo(P(0),R,R*1.08,R,0xe7cc99,9)
 if(!m.lod){
  const tip=min(R*.22,.00016)
  m.huevo(P(1),tip,tip*1.83,tip,0xf9eac2,9)
  for(let n=0;n<42;n++){
   const k=.74+n*.0045,q=P(k),a=n*oro,ext=(.62+.47*r('pelo'+n))*min(.0013,R*2.8)
   m.tallo([q,offset(q,polar(a),ext,y,ext*.44)],min(.000056,R*.11),0xf4e3bb,min(.000008,R*.018),3)
  }
 }
 for(let k=0;k<(all?28:24);k++){
  const a=k*oro+j,d=polar(a),g=curva(t,.86+k*.064,1.81+k*.119)
  if(!g)continue
  const anillo=curva(t,1.6,6.32)*(j===11?b.variante?.026:.018:j===10?.012:.009)
  const p=all?offset(v(),d,anillo*.32*g,y,anillo*.32*g):P(.044+.033*k),l=L*g*(all?.53+.53*r(k):(.39+.27*r(k))*(1-.029*k))
  const Q=eje(13,s=>offset(p,d,l*(.31+.28*r(k+64))*Math.sqrt(s),y,-l*s,polar(a+1.57),.043*l*(sin(k+s*11)-sin(k))))
  m.tallo(Q.path,R*(all?.39:.31)*g,0xe6d19d,.000064*g,5)
  if(!m.lod)for(let z=1;z<=6;z++){
   let q=Q(z*.131),dir=polar(a+z*oro)
   m.tallo([q,offset(q,dir,l*.12,y,-l*.08),offset(q,dir,l*.15,y,-l*.2)],R*.106*g,0xf0daa8,.000021*g,3)
  }
  if(leg&&k%3===0&&t>4)for(let n=0;n<3;n++){
   const w=.0026*curva(t,4,5.8);m.huevo(Q(.19+.041*n),w,w*.93,w,0xcda67c,7)
  }
 }
 m.organos.reserva={foco:P(.47).toArray(),longitud:L}
}
export function flor(b,p,a,w,c,n=5,tipo='simple'){
 if(w<.00001)return
 const {m}=b
 if(tipo==='leg'){
  lamina(b,m,p,a+PI,w*1.27,w*.93,1.42,-.59,c,'petalo')
  for(let s of [-1,1]){lamina(b,m,p,a+s*.62,w,w*.53,.73,-.67,c,'petalo')
   if(b.j===18)m.huevo(offset(p,polar(a+s*.62),w*.58,y,w*.36),w*.19,w*.14,w*.18,0x321b2d,6)}
  lamina(b,m,p,a,w*1.13,w*.29,-.47,1.19,c,'petalo')
  return
 }
 for(let k=0;k<n;k++){
  const az=a+k*tau/n
  lamina(b,m,p,az,w,w*(n>8?.15:.4),.36,-.59,c,'petalo')
 }
 const id=m.piel?.clave
 const ají=['F031','F032','F033'].includes(id),beren=id==='F034'
 const fresa=id==='F061'||id==='F062',cruz=['F004','F006','F102'].includes(id)
 const carnivora=id==='X097'||id==='X098'
 if(m.lod===2||!(ají||beren||fresa||cruz||carnivora)){
  m.disco(offset(p,y,w*.116),w*.24,w*(beren?.46:.2),w*.24,0xedb02c,9)
  return
 }
 if(fresa)m.disco(offset(p,y,w*.14),w*.25,w*.21,w*.25,0xd8b434,12)
 else m.pistilo(p,y,w*(beren?.64:.45),w*.037,id==='X098'?3:1,0xd5e293)
 // Cuatro estambres largos y dos cortos en las crucíferas.
 const numero=fresa?(m.lod?9:18):cruz?6:id==='X097'?15:n
 for(let j=0;j<numero;j++){
  const dir=polar(a+(j+.5)*tau/numero)
  const h=beren?.31:fresa?.25:cruz&&j%3===0?.23:.34
  const q=offset(p,dir,w*(beren?.104:fresa?.305:.21),y,h*w)
  m.filamento([p,q],w*.016,0xffefb3,w*.012,4)
  const R=w*(beren?.062:fresa?.037:.05)
  m.antera(q,R,beren?w*.241:R*1.7,R,ají&&id!=='F032'?0x6c6888:0xfac536,6)
 }
}
