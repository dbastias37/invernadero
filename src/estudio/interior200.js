import {v,y,polar as D,offset as at,curva as S,tinta as mix,cos,sin,PI,tau,max,min,abs} from './malla.js'
import {oro,tira,flor,sobreEje} from './organos.js'

// Los internudos se discretizan primero. Las inserciones se interpolan sobre
// la polilínea dibujada, sin recalcular una curva independiente para los órganos.
function eje(m,fn,l,w,C,end=.59,sides=7,perfil){
 const line=tira(l,fn)
 m.tallo(line,w,C,w*end,sides,perfil)
 return u=>{
  const t=max(0,min(1,u))*l,k=min(l-1,t|0)
  return line[k].clone().lerp(line[k+1],t-k)
 }
}
function hoja(b,m,o,a,L,W,E,B,mad=1,especial=0,id=a){
 if(L<.00003)return
 const {n,color,variante:V,estres:sed}=b, sp=especial!==0
 const cinta=[87,88,90,91].includes(n)&&!sp, mini=[77,89,90,91].includes(n)&&!sp
 const cor=([76,81,82,83,92].includes(n)&&!sp)||sp&&n===81
 const rota=n===76&&mad>.58, forma=n===92, A=E+.6*(1-mad)-sed*.39, bend=B-.43*sed
 const z=D(a+PI/2),d=D(a)
 const step=rota?[60,45,32]:mini?[10,8,6]:cinta?[23,14,9]:[29,18,12]
 const N=(n===95?[20,14,9]:n===91?[8,7,5]:step)[m.lod],K=(n===95?[6,4,3]:n===91?[2,1,1]:(rota?[16,10,7]:mini?[2,2,1]:cinta?[5,3,2]:[9,6,4]))[m.lod]
 const verde=sp?especial:mix(color,0x9ece55,.035+.34*(1-mad)+.05*cos(7*a))
 const nerv=n===85&&!V?0xe66964:n===79?0xe39378:n===92?0x532442:mix(verde,0xe8eeac,n===78?.55:.24)
 // La malla de recorrido tiene 18 tramos. Reservar la ondulación fina
 // para el fragmento y dejar en la silueta sólo las curvas amplias.
 const estriada=(n===80||n===84)&&!sp&&m.piel?.forma
 const espac=n===80?13:n===84?9:n===85?6:n===78?7:5
 const pos=(u,s)=>{
  const t=A+bend*u
  let l=sin(PI*u)**(sp?.62:cinta?.32:n===86?.49:.63)
  if(cinta)l*=1.36-.95*u
  if(cor)l*=1.57-1.17*u
  if(n===77||n===80||n===95)l*=1.26-.72*u
  if(n===86||n===89)l*=.72+.66*u
  if(n===78)l*=.66+.74*u+.24*sin(PI*(3*u+.11))
  if(n===84||n===93||n===92)l=l**.74
  if(n===92||n===94||n===93)l*=1+.068*sin(tau*(n===93?7:13)*u+s)
  if(forma)l*=1+.41*s*(1-u)
  const dist=s*l*W,lat=dist*(.15+.85*S(mad,0,.7))
  const back=cor?W*(n===92?1.08:.69)*abs(s)**1.38*l*max(0,1-u*2.94):0
  const dx=(abs(bend)<.001?u*cos(A):(sin(t)-sin(A))/bend)*L-back*cos(A)
  const dy=(abs(bend)<.001?u*sin(A):(cos(A)-cos(t))/bend)*L-back*sin(A)
  const pliegue=(cinta?.39:(n===78||sp)?.16*sin(u*19+a):-.18)*s*s
  const flauta=estriada?.019*cos(tau*(3*u-.17*abs(s))+a)*s*s:
   n===80||n===84?.034*cos(tau*espac*(u-.15*abs(s))):.02*sin(s*5+a)
  const up=W*l*(pliegue+flauta+.6*(1-mad)*s*s+.06*s*sin(a+7*u))
  return at(o,d,dx-up*sin(t),y,dy+up*cos(t),z,lat+(forma?.38*sin(u*PI)*W:0))
 }
 const col=(u,s)=>{
  const k=abs(s),f=sin(21*u+a)*sin(14*s+u*16)+.44*cos(53*u+37*s+a)
  if(sp)return mix(verde,0xffdfc7,.07+.07*sin(u*PI)+.13*k*k)
  if(n===84)return mix(verde,0xe6f0e1,S(sin(tau*espac*(u-.15*k)),-.48-.5*V,.38)*.65)
  if(n===85)return mix(verde,k<.23?0xccd978:0x10351c,k<.23?.67:.85*S(cos(tau*espac*(u-.18*k)),-.25,.45)*sin(k*PI))
  if(n===82||V&&[76,80,89].includes(n))return mix(verde,n===82&&!V||n===89?0xf3d440:0xffedc0,S(f+.29*cos(s*4),.57,.91))
  if(n===87||n===88&&!V)return mix(verde,n===88?0xc8df4a:0xfff7d1,n===87&&V?S(k,.57,.77):1-S(k,.14,.45))
  if(n===83&&V)return mix(verde,0xc5dd36,1-S(abs(s+.125*sin(u*13)),.14,.45))
  if(n===92)return mix(mix(verde,0xcfded2,S(cos(8*k+5*u+f*.58),-.35,.36)*(.86-.46*V)),0x391d40,S(k,.76,.99))
  if(n===94)return mix(verde,V?0xefbb54:0xcde432,S(k+.12*f,.53,.91))
  if(n===95)return mix(verde,V?0xdcb9d7:0xcae0d7,S(sin(k*PI),.61,.93))
  if(V&&[77,79,86].includes(n))return mix(verde,n===79?0xffcdbc:0xfcf9bb,S(k+.14*f,.71,.98))
  return verde
 }
 const base=m.pos.length/3,M=K*2+1
 // Registrar sólo el limbo. Las espatas conservan su superficie original.
 const mapa=!sp&&m.limbo(id,'plana',mad,{b:base,n:N,c:M})
 for(let j=0;j<=N;j++)for(let i=0;i<M;i++){
  const u=j/N,s=i/K-1
  m.punto(pos(u,s),mapa&&(n===79||n===85&&!V)&&i===K?nerv:col(u,s),.87+.116*u-.083*s+.035*cos(u*21))
  if(!j||!i)continue
  if(rota){
   const x=u-.5/N,k=abs(s-.5/K),p=x-.136*k+(s>0?.015:-.015)
   const split=abs(sin(PI*(p-.134)*6))
   if(p>.09&&p<.85&&k>.51&&split<(.12+.31*k)*S(mad,.56,.95))continue
   if(mad>.83&&((k-.344)/.092)**2+(split/.48)**2<1&&p>.15&&p<.73)continue
  }
  const h=base+j*M+i
  // Igual orientación que Malla.banda para distinguir el envés con faceDirection.
  if(mapa)m.ind.push(h-M-1,h-1,h,h,h-M,h-M-1)
  else m.ind.push(h-M-1,h-M,h,h,h-1,h-M-1)
 }
 if(sp&&(n===80||n===81))m.floral(0,false,{b:base,n:N,c:M})
 if(!sp){
  m.laminas?.push({b:base,n:N,m:M})
  // Esta cuadrícula se teje a mano para dejar los cortes de la monstera.
  if(m.lod===1||m.laminas)(m.rejillas??=[]).push({b:base,n:N,m:M,cerrar:false,manual:!mapa})
 }
 const R=W*(mini?.038:.022)
 if(!mapa)m.tallo(tira(min(n===91?5:16,N),u=>pos(u,0)),R,nerv,R*.086,n===91?3:5)
 if(!mapa&&!mini&&!cinta&&!sp&&m.lod!==2)for(let j=1;j<=espac;j++)for(let s of [-1,1]){
  const u=j/(espac+1.5),h=rota?.218:.85
  m.tallo(tira(5,k=>pos(u+min(.155,.72*(1-u))*h*k,k*s*h)),R*(n===85?.79:.42),nerv,R*.06,4)
 }
 if(!sp)m.foliar(base,a)
}
function nueva(b,m,p,a,L,W,E,B,pet,gr,ap=.7,id=a){
 const {n}=b, R=min(.007,max(.00002,W*.058)),sed=b.estres
 const inicioHoja=m.pos.length/3
 const C=[92,95,94].includes(n)?0x934465:0x679347
 const pc=eje(m,k=>at(p,D(a),pet*k*(cos(ap)-.07*sin(PI*k)),y,pet*(k*sin(ap)+.061*sin(k*PI)-sed*.21*k*k)),6,R,C,.74,7,'peciolo')
 const tip=pc(1)
 if(m===b.parte)b.ancla=pc(.39)
 if(n===84||n===85)m.huevo(tip,R*1.32,R*1.65,R*1.32,0x7b874e,7)
 hoja(b,m,tip,a,L,W,E,B,gr,0,id)
 m.foliar(inicioHoja,a)
}
function roseta(b){
 const {n,t,r,m,parte,variante:V}=b
 const [count,len,ratio,pet,ap]=({
  80:[15,.26,.19,.185,1.07],81:[10,.194,.36,.196,1.02],84:[11,.245,.409,.26,1.1],85:[14,.129,.27,.105,.75],87:[24,.392,.025,.009,.83],92:[12,.146,.438,.099,.71],93:[19,.061,.434,.035,.24]
 })[n]
 const adulto=S(t,.74,5.82),ancho=.005+.012*adulto
 m.huevo(v(),ancho,.69*ancho,ancho,0x567336,10)
 for(let j=0;j<count;j++){
  const a=j*oro+.63,age=j/count,h=S(t,1.33+4.66*age,2.94+4.61*age)
  const g=j<3?.36+.64*h:h
  if(!g)continue
  const X=j===5&&![80,81,87,93].includes(n)?parte:m
  const L=g*len*(.81+.25*r(j)),P=at(v(),D(a),ancho*.72,y,ancho*.24)
  const cinta=n===87
  const E=cinta?.81+.71*age:n===93?.15+.53*age:.49+.59*age
  const B=cinta?-2.43+1.7*age:-1.14+.56*age
  nueva(b,X,P,a,L,L*ratio,E,B,g*pet*(.75+.45*age),min(1,.4+g),ap+.27*(age-.5))
 }
 if(t<=4.58)return
 if(n===80||n===81){
  const ant=n===81
  for(let j=0;j<3;j++){
   const u=S(t,4.61+j*.31,5.71+j*.45),H=(ant?.286:.361)*u*(1-.116*j)
   if(!u)continue
   const a=2.4*j+.57,M=j?m:parte,P=eje(M,k=>at(v(),D(a),H*(.37+.08*j)*k,y,H*k),7,.00366*u,0x70993b,.74)
   if(!j)b.ancla=P(.42)
   const tip=P(1),c=ant?(V?0xf98199:0xcd1b34):0xfffef5
   const C=mix(c,0x759440,S(t,6.58+.21*j,8.24)*.83)
   hoja(b,M,tip,4.5+.25*j,.107*u,(ant?.047:.029)*u,1.07,.52,u,C)
   const Q=eje(M,k=>at(tip,D(1.56),k*u*.025,y,.059*k*u),7,.006*u,ant?0xf1b82f:0xead7a3,.74,10)
   M.floral(2)
   if(!m.lod)for(let z=0;z<64;z++)M.disco(at(Q(z/64),D(z*oro),.005*u),.0015*u,.0016*u,.0015*u,0xfadc75,5)
  }
 }else if(n===87){
  for(let j=0;j<3;j++){
   const g=S(t,4.64+j*.28,5.99+j*.27),a=1.01+j*oro
   if(!g)continue
   const antes=m.pos.length/3,inicioHijuelo=parte.pos.length/3
   const P=eje(m,k=>at(v(),D(a),g*k*.394,y,g*(.16*sin(k*PI)-.106*k*k)),20,.00177*g,0x96ae66)
   for(let z=0;z<5;z++)flor(b,P(.53+z*.081),a+z,.009*g*(1-S(t,6.3,7.12)),0xfff9e1,6)
   const u=S(t,5.43+.25*j,6.77+.11*j)
   if(u){
    const tip=P(1),M=j?m:parte
    if(!j)b.ancla=tip
    M.huevo(tip,.006*u,.005*u,.006*u,0x81a446)
    const desde=M.pos.length/3
    for(let h=0;h<10;h++)hoja(b,M,tip,h*oro,u*(.062+.046*r(h)),.0042*u,.64+.115*h,-1.23,u,0,`r${j}.${h}`)
    M.foliar(desde,'r'+j)
   }
   m.rama(antes,j,P(0),P(1),.00177*g,.028*u)
   if(!j)parte.rama(inicioHijuelo,j,P(0),P(1),.00177*g,.028*u)
  }
 }else if(n===93||n===92){
  const vio=n===93
  for(let i=0;i<8;i++){
   const u=S(t,4.7+i*.11,5.81+i*.12),a=i*oro+.7,L=(vio?.085:.188)*u*(.76+.27*r(90+i))
   if(!u)continue
   const M=!i&&vio?parte:m,Q=eje(M,k=>at(v(),D(a),k*.69*L,y,k*L),5,.00167*u,0xaa7666)
   if(M===parte)b.ancla=Q(.48)
   flor({...b,m:M},Q(1),a,u*(vio?.015:.01),mix(vio?V?0xed7ab4:0x7136bb:0xffcece,0xbc9559,S(t,7.11,8.6)),vio?5:4)
  }
 }
}
// El nudo es un ensanchamiento continuo de la propia corteza.
// Conservar el eje del nivel anterior para no desplazar los pecíolos.
function ejeNudos(m,fn,N,R,H,color,ficus){
 const linea=tira(18,fn),punto=u=>sobreEje(linea,u)
 const filas=[{u:0,ancho:1},{u:.08,ancho:1}]
 for(let j=0;j<N;j++){
  const k=j===N-1?1:.168+.832*j/(N-1)
  const h=min(.28/N,R*(1-.54*k)/H)
  if(j)filas.push({u:k-.416/(N-1),ancho:1})
  for(const [desfase,ancho] of [[-1,1],[-.46,1.095],[-.32,1.16],[0,1.18],[1,1]]){
   const u=k+desfase*h
   if(u<=1)filas.push({u,ancho,anillo:ficus&&desfase===-.46})
  }
 }
 filas.sort((a,b)=>a.u-b.u)
 const muestras=filas.filter((f,i)=>!i||f.u-filas[i-1].u>1.e-6)
 const path=muestras.map(f=>punto(f.u))
 m.tallo(path,R,color,R*.46,12)
 const {b,c,n}=m.ultima,extra=n+1-muestras.length
 const cicatriz=mix(color,0xab6242,.76)
 for(const [i,{u,ancho,anillo}] of muestras.entries()){
  const p=path[i],factor=ancho*(1-.54*u)/(1-.54*(i+extra)/n)
  for(let j=0;j<c;j++){
   const k=3*(b+(i+extra)*c+j)
   m.pos[k]=p.x+(m.pos[k]-p.x)*factor
   m.pos[k+1]=p.y+(m.pos[k+1]-p.y)*factor
   m.pos[k+2]=p.z+(m.pos[k+2]-p.z)*factor
   if(anillo)cicatriz.toArray(m.col,k)
  }
 }
 return u=>{
  const i=max(1,muestras.findIndex(f=>f.u>=u))
  return path[i-1].clone().lerp(path[i],(u-muestras[i-1].u)/(muestras[i].u-muestras[i-1].u))
 }
}
function tronco(b){
 const {n,t,m,parte,r,variante:V}=b
 const [N,H,R,L,W,P]=({
  76:[9,.38,.016,.318,.413,.267],77:[10,.57,.011,.087,.217,.014],78:[10,.71,.013,.276,.325,.043],79:[11,.626,.012,.241,.245,.031],86:[8,.169,.0056,.079,.344,.016],88:[9,.62,.034,.506,.076,.028],89:[10,.495,.009,.117,.205,.16],94:[7,.31,.004,.127,.333,.034]
 })[n]
 const alto=.228+.772*S(t,1.31,6.21),g=R*(.52+.48*S(t,1.57,5.6)),B=H*alto
 const aro=n===76,col=aro||n===86?0x607a38:n===94?0x7e3743:n===79||n===78?mix(0x719340,0x596836,alto):0x89613e
 const perfil=k=>v(B*(aro?.31:.033)*k+.017*B*sin(k*6),B*k,.024*B*sin(k*9))
 const nudos=m.piel?.ejes&&n!==88&&n!==77
 const p=nudos?ejeNudos(m,perfil,N,g,B,col,n===78||n===79):eje(m,perfil,18,g,col,n===88?.94:.46,10)
 // La corteza anillada sigue la superficie del tronco. Evitar los
 // discos independientes que se separaban en la parte estrecha.
 if(n===88&&m.lod===2)for(let a=1;a<21;a++)m.huevo(p(a/22),g*1.05,g*.15,g*1.05,0x69482e,9)
 if(n===88||n===77){
  const dr=n===88
  for(let j=0;j<(dr?3:10);j++){
   const a=j*oro+.37,u=j===0?alto:S(t,1.16+j*.34,3.11+j*.31)
   if(!u)continue
   const o=p(1-j*(dr?.23:.081)),w=u*(dr?.104:.19)*(.76+.43*r(j))
   const ini=m.pos.length/3,apice=parte.pos.length/3
   const rama=eje(m,k=>at(o,D(a),w*k,y,w*(dr?k*1.42:.77*k-.91*k*k+.24*sin(PI*k))),10,g*(dr?.56:.36)*u,col,dr?.57:.13)
   const M=dr?13:8
   for(let k=0;k<M;k++){
    const h=j===0&&k<4?u:u*S(t,1.12+k*.16+j*.24,2.03+k*.2+j*.23)
    if(!h)continue
    const X=j===0&&k===4?parte:m,l=L*h*(.73+.36*r(11*j+k))
    const desde=X.pos.length/3
    nueva(b,X,rama(dr?.76+k*.24/(M-1):.09+k*.91/(M-1)),dr?k*oro+a:a+(k%2?1:-1)*(1.28-k*.07),l,W*l,dr?.49+.096*k:.35-.064*k,dr?-2.51+.13*k:-.84,h*P,min(1,.3+h),.7,`t${j}.${k}`)
    X.foliar(desde,'t'+j+'.'+k)
   }
   m.rama(ini,j,o,rama(1),g*(dr?.56:.36)*u)
   if(!j)parte.rama(apice,j,o,rama(1),g*(dr?.56:.36)*u)
  }
  return
 }
 for(let i=0;i<N;i++){
  let k=i/(N-1),a=i*(n===94?PI/2:oro)+.53
  const age=S(t,1.19+k*4.92,2.87+k*4.7)
  const u=i===0||i===1?.3+.7*age:age
  if(!u)continue
  const q=p(.168+.832*k),A=i===4?parte:m
  const l=L*(.76+.26*r(i))*(1-.18*(1-k))*u
  const R0=g*(1-.54*(.168+.832*k))
  if(!nudos)m.huevo(q,1.17*R0,.82*R0,1.17*R0,col,8)
  if(n===89){
   const tip=eje(A,k=>at(q,D(a),P*u*.93*k,y,P*u*(.46*k+.12*sin(PI*k))),7,.003*u,0x699136,.62)
   const num=5+2*(i%2)
   if(i===4)b.ancla=tip(.48)
   for(let j=0;j<num;j++){
    const az=a+tau*j/num,w=l*(.88+.18*cos(tau*j/num))
    const pt=eje(A,k=>at(tip(1),D(az),k*w*.176,y,k*w*.084),3,.0015*u,0x789348,.59,7,'peciolo')
    hoja(b,A,pt(1),az,w,w*W,.31+.21*k,-.92,u)
   }
  }else{
   const desde=A.pos.length/3
   nueva(b,A,q,a,l,l*W,(aro?.42:.24)+.65*k,(n===86?-.29:-1.06)+.38*k,P*u,aro&&i<3?.5:u,.46+k*.35)
   A.foliar(desde,'h'+i)
   if(n===94){
    const opuesta=m.pos.length/3
    nueva(b,m,q,a+PI,l,l*W,.24+.65*k,-1.06+.38*k,P*u,u,.46+k*.35,'o'+i)
    m.foliar(opuesta,'o'+i)
   }
   if(aro&&i%2===1){
    const u0=S(t,1.75+k*4.4,3.25+k*4.55)
    if(u0)eje(m,x=>at(q,D(a+1.43),u0*(.029*sin(x*PI)+.139*x),y,-u0*q.y*x, D(a),.026*u0*x*sin(x*6)),11,.0037*u0,0x906843,.58)
   }
  }
 }
 const apex=p(1)
 if(n===79||n===78||aro){
  const l=.081*alto
  m.huevo(at(apex,y,.37*l),.095*l,l*.48,.095*l,n===79?0xb43334:0x78a23c,11,q=>{q.x*=1-.48*q.y;q.z*=1-.48*q.y})
 }
 if(n===86||n===94){
  const h=.098*S(t,4.86,6.27)
  if(h){
   const esp=eje(m,k=>at(apex,y,h*k,D(1.2),.26*h*k),7,.025*h,0x95a866)
   if(n===86)m.floral(2)
   if(n===94)for(let i=0;i<16;i++)flor(b,at(esp(.28+i*.044),D(i*oro),.03*h),i*oro,.045*h,0x9084ea,5)
  }
 }
}
function guias(b){
 const {n,t,m,parte,r}=b,Q=n===95,N=Q?9:8,est=Q?6:3
 for(let j=0;j<est;j++){
  const g=j?.97*S(t,.93+j*.28,3.69+j*.38):.28+.72*S(t,1.72,5.84)
  if(!g)continue
  const a=.68+j*oro,L=(Q?.308:.447)*g*(.78+.28*r(j))
  const ini=m.pos.length/3,apice=parte.pos.length/3
  const tallo=eje(m,k=>at(v(),D(a),L*(.28*k+.42*sin(k*1.89)),y,L*(.47*sin(k*2.33)+k*.19-.68*k*k),D(a+PI/2),L*.063*sin(k*6)),20,.004*g,0x649355,.58)
  for(let i=0;i<N;i++){
   const u=i/(N-1),p=tallo(.106+.894*u),A=a+(i%2?1:-1)*(1.47-u*.7)
   const M=j===0&&i===3?parte:m
   const h=i<2&&j===0?g:S(t,1.36+u*3.24+.26*j,2.79+u*3.65+.24*j)*S(g,0,.51)
   if(!h)continue
   const l=h*(Q?.088:.122)*(.79+.27*r(i*5+j))
   m.huevo(p,.0043*g,.0048*g,.0043*g,0x6f8039,7)
   nueva(b,M,p,A,l,l*(Q?.231:.354),1.02-.8*u,-.87,(Q?.004:.073)*h,h,.86)
   if(!Q){
    eje(m,k=>at(p,D(A+PI),.017*h*k,y,-.023*h*k*k),4,.0019*h,0x8d6745,.34)
    hoja(b,m,p,A+.37,.029*h,.004*h,1.09,-.41,1,n===83?0xb08047:0x759349)
   }
  }
  if(Q&&t>5.12)flor(b,tallo(1),a,.008*S(t,5.12,6.43),0xe364c4,3)
  m.rama(ini,j,tallo(0),tallo(1),.004*g)
  if(!j)parte.rama(apice,j,tallo(0),tallo(1),.004*g)
 }
}
function palmas(b){
 const {n,t,m,r,parte,variante:V}=b,are=n===91
 const c=are?(V?0x80a34c:0xba9f32):0x728747
 for(let i=0;i<(are?4:1);i++){
  const a=.28+i*oro,h=i?S(t,1.42+i*.29,4.11+i*.43):.23+.77*S(t,1.33,5.94)
  if(!h)continue
  const H=(are?.51:.38)*h*(1-.084*i),w=(are?.012:.006)*h
  const st=eje(m,k=>at(v(),y,H*k,D(a),H*k*(i?.39:.054)),8,w,c,.67,9)
  for(let k=1;k<10;k++)m.huevo(st(k*.09),w*(1.08-.029*k),w*.17,w*(1.08-.029*k),0x77803d,8)
  const J=are?5:8
  for(let j=0;j<J;j++){
   const u=j<2&&i===0?h:h*S(t,1.42+.54*j+.33*i,2.87+.47*j+.31*i)
   if(!u)continue
   const X=!i&&j===3?parte:m,az=a+j*oro,R=(are?.572:.365)*u*(.85+.25*r(i*100+j))
   const O=st(.64+.36*j/(J-1))
   const inicioHoja=X.pos.length/3
   const fr=eje(X,k=>at(O,D(az),R*k*(1-.068*j),y,R*((.69+.093*j)*k-(.91-.063*j)*k*k)),18,.005*u,c,.14,6)
   if(X===parte)b.ancla=fr(.12)
   const pares=are?13:9
   for(let k=0;k<pares;k++)for(let s of [-1,1]){
    let f=.22+.77*(k+(s===1?.23:0))/pares,l=R*(are?.41:.343)*(.44+.56*sin(f*PI))*(V&&!are?1.21:1)
    hoja(b,X,fr(f),az+s*(1.35-.43*f),l,l*(are?.071:.115),.57-.46*f,-.74,u,0,`f${i}.${j}.${k}.${s}`)
   }
   X.foliar(inicioHoja,'f'+i+'.'+j)
  }
 }
}
export function modelar(b){
 const n=b.n=Number(b.e.clave.slice(1))
 if([80,81,84,85,87,92,93].includes(n))roseta(b)
 else if(n===90||n===91)palmas(b)
 else if(n===82||n===83||n===95)guias(b)
 else tronco(b)
}
