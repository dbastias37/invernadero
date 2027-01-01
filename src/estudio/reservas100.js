import {v,y,offset as add,polar as d,curva as s,tinta as mix,cos,sin,PI,tau,max,min} from './malla.js'
import {oro as G,tira,lamina,flor} from './organos.js'
const X=d(0),Z=d(PI/2)
function punto(p,a,r,h=0){return add(p,d(a),r,y,h)}
function arco(m,p,q,w,c,h=0,end=w*.6){
 if(w<.00001)return
 const n=h===0?1:w<.00095?3:m.lod?4:7
 m.tallo(tira(n,u=>add(p.clone().lerp(q,u),y,h*sin(PI*u))),w,c,end,w<.001?4:7)
}
// Lámina con nervios que se abren desde el pecíolo. El borde cambia con el taxón.
function hoja(b,m,p,a,L,K,C,e=.25,id=a){
 if(L<.0002)return
 const A=(K==='oca'||K==='fresa'?[20,14,10]:[24,16,10])[m.lod],n=[4,3,2][m.lod],u=d(a),w=d(a+PI/2)
 function P(t,f){
  let z=max(0,sin(PI*t))**.61,l=0,H=0
  if(K==='cor'){z=z**.65*(.77-.46*t);l=-.41*sin(PI*t**.6)*f*f}
  if(K==='oca'){z*=.21+.47*t;l=-.19*(1-f*f)**4*t**4}
  if(K==='lob'){z*=.6+.125*cos(10*t+f*1.6);l=-.16*f*f*sin(2*PI*t)}
  if(K==='fresa'){z*=(.25+.36*t)*(1+.084*sin(t*57));H=.06*f*f}
  if(K==='cardo'){z*=.19+.111*cos(PI*10*t)+.033*cos(PI*28*t);l=.12*f*f*sin(PI*t)}
  if(K==='ruib'){z=z**.57*(.84-.24*t+.075*sin(24*t+f));l=-.33*sin(PI*t**.5)*f*f;H=.06*sin(19*t+f)*f*f}
  if(K==='largo'){z*=.12;H=.03*f*f}
  if(K==='lanza')z*=.27
  return add(p,u,L*(cos(e)*t+l),w,L*z*f,y,L*((sin(e)-b.estres*.39)*t+.115*sin(PI*t)+H-.024*f*f))
 }
 const inicioHoja=m.pos.length/3
 m.banda(A,n*2+1,(t,_,k)=>m.punto(P(t,k/n-1),mix(C,0xbae263,.16*t),.89+.11*cos(k/n-1)),false)
 const mapa=m.limbo(id)
 let g=L*.013
 if(!mapa)m.tallo(tira(10,t=>P(t,0)),g,mix(C,0xd6ee9c,.55),g*.1,4)
 if(!mapa&&!m.lod)for(let i=1;i<=4;i++)for(let z of [-1,1])m.tallo(tira(3,t=>P(.16*i+t*.22,z*t*.9)),g*.39,mix(C,0xe6efb8,.34),g*.08,3)
 m.foliar(inicioHoja,a)
}
// Cuerpo axial de la reserva con costillas, ojos o ramificaciones.
function reserva(m,k,p,q,R,c,key){
 if(R<.00005)return
 const D=q.clone().sub(p).normalize(),u=D.clone().cross(Math.abs(D.y)>.92?X:y).normalize(),w=u.clone().cross(D)
 const r=(t,a)=>{
  let f=max(0,sin(t*PI))**([24,25].includes(k)?.83:.44)
  if(k===22)f*=.35+1.1*t
  if([20,22,27,28,29].includes(k))f*=1+.095*cos(39*t+sin(a))
  if(k===23)f*=.95+.13*sin(15*t+2*a)
  if(k===26)f*=1.41-1.13*t
  return f
 }
 const P=(t,a)=>add(p.clone().lerp(q,t),u,R*(r(t,a)*cos(a)+.13*sin(t*PI)),w,R*r(t,a)*sin(a))
 m.banda([37,23,13][m.lod],[24,15,9][m.lod],(t,a)=>{
  const ring=(k>=27||k===20||k===22),spot=k===21&&sin(18*t+cos(2*a))+.9*sin(8*a+17*t)>1.42
  let pat=spot?0xc33266:k===22&&sin(a*6-4*t)>.81?0x923963:mix(c,0x673714,ring?.23*max(0,-cos(t*39+sin(a))):.012)
  m.punto(P(t,a),pat,.9+.1*cos(a+key)+.033*sin(a*9))
 })
 if([20,22,23,27,28].includes(k))for(let i=1;i<6;i++){
  let t=i/6,a=i*G+key,U=P(t,a),f=R*(k===23?.54:.11)
  m.huevo(U,f,f*.87,f,k===23?c:mix(c,0x9b3d27,.41),10)
 }
 if(k===24||k===25)arco(m,q,add(q,D,.03),R*.055,0xc29062,-.005,.00008)
}
function bajo(b,k){
 const {e,m,parte,t,color:c,variante:V,r}=b,zero=v(),g=s(t,.74,2.25),u=s(t,1.4,5.5),f=s(t,4,7),T=s(t,5.08,6)*(1-s(t,k===23||k===22?6.98:6.2,k===23||k===22?8:7.59))
 if(k!==24&&k!==26){
  const a=e.mm[0]*.001*(1-.55*s(t,2.6,6.3))
  reserva(m,k,v(),k===29?v(0,-a,0):v(-a*.93,-a*.36,0),a*e.mm[1]/e.mm[0]*.5,c,2)
  m.huevo(v(),.003+.006*g,.004+.008*g,.003+.006*g,k===27?0xaf6864:0x98a743,10)
 }
 if(k===26){
  const W=1-s(t,3,5)
  reserva(m,26,v(),v(.002,.028*W,0),.009*W,c,1)
  for(let i=0;i<9;i++){
   const a=i*tau/9,p=punto(zero,a,.011*f,-.025*f),q=punto(zero,a,.004*f,.015*f)
   reserva(parte,26,p,q,(V?.009:.010)*f,mix(c,0xfff6ec,.26+.2*cos(a)),a)
  }
  b.ancla=v(0,.008,0)
  if(f)parte.huevo(v(0,-.021*f,0),.015*f,.006*f,.015*f,0xdfc69c,16)
 }else for(let i=0;i<(k===25?8:5);i++){
  const a=1.17+G*i,F=s(t,3.25+.25*i,6.71+.12*i),U=s(t,2+.14*i,4.2+.22*i)
  const j=k-20,B=i?m:parte
  const p=punto(zero,a,[.073,.079,.11,.09,.018,.016,0,.01,.011,.032][j]*U,-[.061,.054,.055,.061,.022,.024,0,.008,.01,.026][j]*U)
  arco(m,zero,p,U*(k>=27?.005:.0017),0xbca471)
  let L=[.071,.045,.092,.072,.144,.153,0,.074,.06,.046][j]*(1+.16*r(i))*(V?.94:1)*F,R=[.015,.017,.019,.019,.028,.021,0,.014,.012,.016][j]*F
  let q=punto(p,a,L*(k>=27?.98:k===25?.46:.71),-L*(k>=27?.15:k===25?.91:.67))
  reserva(B,k,p,q,R,c,i)
  if(k===27||k===28)reserva(B,k,p.clone().lerp(q,.45),punto(p,a+.7,L*.8,.001),R*.72,c,i)
  if(!i)b.ancla=p.clone().lerp(q,.25)
 }
 if(k<=25){
  const alto=[.19,.097,.52,.78,.07,.59][k-20],largo=[.129,.214,.21,.059,.37,.098][k-20]
  const N=k===23?1:k===22?3:k===25?2:4,H=(.054*g+(alto-.054)*u)*(k===24?.84:1)
  for(let j=0;j<N;j++){
   const a=G*j+.38,A=k===24&&j===0?.42+.58*u:s(t,.78+j*.31,2.53+j*.56)
   if(!A)continue
   const P=h=>punto(zero,a+.45*sin(h*5),h*largo*A,A*(h*H+(k===24?.034+.031*sin(PI*h):.012)*h))
   let col=k===21||k===20?0x9d5a55:0x6c973d
   m.tallo(tira(14,P),.0046*A,col,.001*A)
   for(let i=1;i<=7;i++){
    let l=A*(k===24&&j===0&&i===1?.64+.36*u:s(t,1.21+.345*i+.2*j,2.3+.395*i+.21*j))
    if(!l)continue
    for(let z=0;z<(k===25||k===23&&i<=5?2:1);z++){
     const p=P(i/7),a2=a+i*G+z*PI,q=punto(p,a2,l*.041,l*(k===24?.056:.032))
     const desde=m.pos.length/3
     arco(m,p,q,.0016*l,col)
     const C=k===24&&V?0x60415a:k===21?0x498843:k===22?0x437a50:0x518039
     for(let h=k===20?-1:0;h<=(k===20?1:0);h++)hoja(b,m,q,a2+h*2.07,[.031,.057,.082,.168,.086,.133][k-20]*l,k===20?'oca':k===22||k===24&&V?'lob':k===23?'lanza':'cor',C,.26-.08*i,`h${j}.${i}.${z}.${h}`)
     m.foliar(desde,'h'+j+'.'+i+'.'+z)
    }
   }
   if(T){
    const q=punto(P(1),a,.042*T,.069*T)
    arco(m,P(1),q,.0014*T,col)
    if(k===21)for(let z=0;z<9;z++)flor(b,q.clone().lerp(P(1),z*.066),z*G,.003*T,0xe2dc82)
    else{
     flor(b,q,a,[.013,0,.027,.044,.029,.022][k-20]*T,[0xf9c624,0,0xff7934,0xffc321,0xedc5fa,0xf4ba1c][k-20],k===23?15:k===25?10:5)
     if(k===23)for(let h of [-1,1]){
      const seed=P(h===1?.86:.71),tip=punto(seed,a+(h===1?0:PI),.138*T,.138*T)
      arco(m,seed,tip,.003*T,col,.016*T);flor(b,tip,h,.038*T,0xffc52c,13)
      m.disco(add(tip,y,.005*T),.013*T,.006*T,.013*T,0x945116,10)
     }
     if(k===22)arco(m,q,punto(q,a,-.034*T,-.023*T),.006*T,0xb83318,0,.0005)
     if(k===23||k===25||k===24){let R=(k===23?.014:.007)*T;m.disco(add(q,y,R*.31),R,R*.44,R,k===24?0x8a3764:0x81431f,12)}
    }
   }
  }
 }else{
  const N=[10,13,8,7][k-26],H=[.08,.43,.16,.067][k-26]*(g*.12+u*.88)
  if(H)arco(m,zero,v(0,H,0),.006*g,0x8ea856)
  for(let i=0;i<N;i++){
   const U=s(t,1.1+i*2.7/N,2.9+i*3.2/N),a=k<=27?.26+i*PI+.07*sin(i):G*i
   if(!U)continue
   const p=v(0,H*(.1+.9*i/N),0),q=punto(p,a,(k>=28?.17:.019)*U,(k===29?.26:k===28?.147:.029)*U*(1+.18*cos(i)))
   arco(m,p,q,.005*U,k===29&&V?0x54283c:0x76a441,.017*U)
   if(k===26)lamina(b,m,q,a,.33*U,.011*U,1.31,.25*(N-i),0x598b66,'cinta')
   if(k===27)hoja(b,m,q,a,.176*U,'largo',0x4b7d38,.32)
   if(k===28)hoja(b,m,q,a,.296*U,'lanza',0x5c9035,.58)
   if(k===29)hoja(b,m,q,a,.238*U,'cor',0x3b7947,-.49)
  }
  if(T){
   let p=v(.065,.31,.03).multiplyScalar(T)
   arco(m,zero,p,.004*T,0x77a545)
   if(k===26)for(let i=0;i<22;i++){
    let q=punto(p,G*i,T*.022,.023*T*r(i))
    arco(m,p,q,.0005*T,0x87a35f);m.disco(q,.004*T,.005*T,.004*T,0xe9c7db)
   }
   else if(k===29){
    m.disco(p,.009*T,.058*T,.009*T,0xffd883,14)
    lamina(b,m,add(p,y,-.051*T),3,.15*T,.047*T,1.28,.33,0xffffc1,'petalo')
   }else for(let i=0;i<28;i++){
    const q=add(p,y,.003*i*T)
    lamina(b,m,q,G*i,.045*T,.014*T,1.05,.53,i>16?k===27?0xb84644:0xffddd9:0x82ab39,'petalo')
   }
  }
 }
}
// Frutillas y frutos agregados de Rubus. El receptáculo de la frambuesa se queda en el pedicelo.
function agregado(b,k,p,a,U,B){
 const {m,t,color,variante:V}=b,fr=k<63
 const apertura=s(U,.02,.35)*(1-s(U,.42,.62)),g=s(U,.44,.96)
 if(apertura)flor(b,p,a,apertura*(fr?.017:.013),k===67?0xf8c3da:0xfffcde)
 for(let z=0;z<6;z++)lamina(b,m,p,a+z*tau/6,.009*s(U,.02,.37),.0024,.64,-.47,0x708337,'caliz')
 if(!g)return
 const R=g*(fr?(k===62?.012:.017):.009),L=R*(fr?(V?1.62:2.17):V&&k===67?3.18:2.46),shade=mix(0xb8d456,mix(k===67?0xe54237:0xf8ecbf,color,s(U,.78,.95)),s(U,.47,.76))
 const P=(u,a)=>punto(p,a,R*sin(PI*u)**(fr?.5:.4)*(fr?1.21-u*.64:.91),-L*u)
 if(fr){
  B.banda([25,17,9][B.lod],[26,17,10][B.lod],(u,z)=>B.punto(P(u,z),shade,.94+.06*cos(7*z)))
  const N=B.lod===0?75:B.lod===1?36:12
  for(let z=0;z<N;z++){
   const u=.078+.865*(z+.5)/N,w=R*.031
   B.huevo(P(u,z*G),w,w*1.7,w,k===62?0xb6522f:0xffda78,5)
  }
 }else{
  const C=k===67?B:m
  C.huevo(add(p,y,-L*.39),R*.52,L*.47,R*.52,k===67?shade:0xffdc9d,11)
  // Pared hueca terminada en una cúpula de drupéolas.
  B.banda(12,15,(u,z)=>B.punto(punto(p,z,R*.63*(1-s(u,.55,1)),-L*u),shade))
  for(let z=0;z<40;z++){
   const u=.047+.93*z/39,w=R*(.33+.056*cos(z))
   B.huevo(P(u,z*G),w,w*1.01,w,shade,6)
  }
 }
}
function fragaria(b,k){
 const {m,t,parte,r,variante:V}=b,A=s(t,.2,4.88),c=k===62?0x2e6044:0x437c32
 m.huevo(v(),.008,.012,.008,0x817130)
 function trio(o,a,h,col,id){
  for(let i=-1;i<=1;i++)hoja(b,m,o,a+1.36*i,h,'fresa',col,.21+.33*cos(a),id+'.'+i)
 }
 for(let i=0;i<11;i++){
  const a=G*i,U=i===0?.57+.43*A:s(t,.32*i,1.7+.39*i),H=U*(.087+r(i)*.054)*(k===62?.73:1)
  if(!H)continue
  const q=punto(v(),a,H*.66,H)
  const desde=m.pos.length/3
  arco(m,v(),q,.0018*U,0x8f9f4c,.012*U)
  trio(q,a,.061*U*(V?.91:1),c,'h'+i)
  m.foliar(desde,'h'+i)
 }
 let est=s(t,3.21,6.7)
 if(est){
  let D=punto(v(),.04,(k===62?.302:.226)*est,.002)
  arco(m,v(),D,.0012*est,0xb65743,.019*est)
  let U=s(t,4.88,7.9)
  if(U)for(let i=0;i<4;i++){
   const p=punto(D,i*G,.024*U,.044*U)
   const desde=m.pos.length/3
   arco(m,D,p,.001*U,0x879047)
   trio(p,i*G,.027*U,c,'s'+i)
   m.foliar(desde,'s'+i)
   arco(m,D,punto(D,i*G,.012*U,-.037*U),.0007*U,0xe8d1af)
  }
 }
 for(let i=0;i<5;i++){
  const a=1.33+i*G,U=s(t,4.09+.15*i,6.91+.154*i)
  if(!U)continue
  const p=punto(v(),a,(.112+.052*U)*U,(.135-.071*U)*s(U,0,.3))
  arco(m,v(),p,.0016*s(U,0,.3),0x80a046,.038*U)
  if(!i)b.ancla=p
  agregado(b,k,p,a,U,i?m:parte)
 }
}
function perenne(b,k){
 const {m,t,parte,color:c,r,variante:V}=b,Grow=s(t,.23,5.91)
 m.huevo(v(),.033,.018,.026,0x946640,12)
 if(k===63){
  for(let i=0;i<10;i++){
   const a=i*G,h=punto(v(),a,.024,0)
   arco(m,h,punto(h,a,.063,-.064),.004,0xb89b72,-.019,.0006)
   const u=s(t,i?i*.37:.89,i?i*.37+2.11:5.99),f=s(t,i?2.88+i*.52:7.02,i?5.36+i*.61:8),H=.017+.185*u+.31*f,B=i?m:parte
   const P=z=>punto(h,a,(.019*u+.135*f)*z*z,H*z)
   const inicioBrote=B.pos.length/3
   B.tallo(tira(10,P),.008,c,.005,10)
   if(!i)b.ancla=P(.43)
   for(let n=0;n<15;n++){
    let z=1-(n/15)**1.67,w=.004+.004*u
    const q=punto(P(z),n*G,.0045)
    lamina({...b,esHoja:true,idHoja:'escama'+i+'.'+n},B,q,n*G,w*2.8,w*.69,1.46,.28,mix(c,0x684459,.43),'petalo')
   }
   if(f)for(let n=0;n<9;n++){
    const p=P(.39+n*.063),a2=n*G,q=punto(p,a2,.116*f*(1-n*.06),.056*f)
    arco(B,p,q,.001*f,0x59803c)
    for(let z=0;z<7;z++){
     let Q=p.clone().lerp(q,z/8)
     for(let v=0;v<3;v++){
      B.tallo([Q,punto(Q,a2+.95*(v-1),.018*f,.012*f),punto(Q,a2+.95*(v-1),.031*f,.017*f)],.00049*f,0x568535,.00007*f,3)
      B.limbo('cladodio'+i+'.'+n+'.'+z+'.'+v,'tubo',f)
     }
     if(z===6&&t>=5.7){let R=.003*s(t,5.7,6.1);B.tubo(4,12,(u,a)=>{
      const ancho=R*(.32+.63*sin(PI*u*.64))*(1+.095*cos(6*a))
      B.punto(punto(Q,a,ancho,-R*u*(1.93+.18*cos(6*a)*u**3)),0xe8e7b6)
     })}
    }
   }
   B.foliar(inicioBrote,'b'+i,'Brote')
  }
  return
 }
 for(let i=0;i<12;i++){
  const a=i*G+.99,U=i===0?.13+.87*Grow:s(t,i*.26,i*.27+2.49),card=k===64
  if(!U)continue
  const L=U*(.7+.34*r(i)),p=punto(v(),a,L*(card?.146:.237),L*(.116+.222*r(i))),B=card||i?m:parte
  arco(B,v(),p,.011*U,card?0x9daa83:c,.038*U,.009*U)
  hoja(b,B,p,a,L*(card?.34:.249),card?'cardo':'ruib',card?0x779579:0x478339,.57-.91*r(i))
  if(!i&&!card)b.ancla=p.clone().multiplyScalar(.37)
 }
 const f=s(t,k===64?3.68:5.66,k===64?6.38:7.96)
 if(!f)return
 const p=v(0,.53*f,0)
 arco(m,v(),p,.012*f,0x799752)
 if(k===64){
  const U=s(t,4.29,6.83),F=s(t,7.02,7.91),Y=U*(V?.119:.101)
  if(!Y)return
  parte.huevo(add(p,y,Y*.48),Y*.36,Y*.5,Y*.36,c,14)
  b.ancla=add(p,y,Y*.48)
  for(let n=0;n<52;n++){
   let u=n/52,h=u*.89,a=n*G,q=punto(p,a,Y*.306*sin(PI*h)**.61,Y*.76*h)
   lamina(b,parte,q,a,Y*.47,Y*.149,1.26+.78*u-.51*F,-.66+.28*u,mix(c,0xacc64e,.21*cos(a)+.22),'petalo')
  }
  if(F)for(let n=0;n<89;n++){
   let q=punto(p,G*n,Math.sqrt(n/89)*Y*.32,Y*.83)
   arco(parte,q,punto(q,G*n,Y*.074,Y*.63*F),Y*.021*F,mix(0x672988,0xc484f7,r(n)))
   if(Y*.021*F>=.00001)parte.floral(1)
  }
 }else for(let i=0;i<13;i++){
  let o=add(p,y,-.016*f*i),q=punto(o,G*i,.009*i*f,.067*f)
  arco(m,o,q,.002*f,0xb7b484)
  for(let n=0;n<9;n++)m.disco(o.clone().lerp(q,n/8),.008*f,.007*f,.007*f,0xf2e5be)
 }
}
function arbusto(b,k){
 const {m,t,parte,color:c,variante:V,r}=b,rub=k<68
 for(let i=0;i<4;i++){
  let a=i*G+.7,A=!i?.23+.77*s(t,.21,4.55):s(t,.11+i*.67,3.53+i*.51)
  if(!A)continue
  const P=u=>punto(v(),a,(k===67?.44:.212)*u**1.5*A,A*u*((k===70?.51:k===67?.83:.66)-.03*i-(k===67?.45:.09)*u))
  m.tallo(tira(14,P),A*.007,rub?0x905c47:0x85683c,A*.002,8)
  for(let n=0;n<(rub?7:8);n++){
   const p=P(.22+n*(rub?.127:.106)),az=1.16+(n-4)*G+a-.7,H=A*(.066+.052*r(n)),q=punto(p,az,H,H*.49)
   arco(m,p,q,.002*A,0x668333,.003*A)
   if(k===67||k===70)arco(m,p,punto(p,az-.37,.013*A,-.011*A),.0021*A,0x733c32,.004*A,.0001)
   const desde=m.pos.length/3
   for(let z=rub?-1:0;z<=(rub?1:0);z++)hoja(b,m,q,az+z*1.38,A*(rub?.075:.066)*(V?.97:1),rub?'fresa':'lob',k===67?0x345e34:k===69?0x486c31:0x59873b,.33*sin(n),`h${i}.${n}.${z}`)
   m.foliar(desde,'h'+i+'.'+n)
   const U=s(t,4.39+.137*i+.054*(n-4),6.89+.146*i+.089*(n-4))
   if(!U||n<4||n>(rub?5:6))continue
   const take=!i&&n===4,B=take?parte:m,Q=punto(q,az,.033*U,-.021*U)
   arco(m,q,Q,.0014*U,0x879745)
   if(take)b.ancla=Q
   if(rub)agregado(b,k,Q,az,U,B)
   else{
    const N=k===70?1:k===68?9:6
    let R=Q
    for(let j=0;j<N;j++){
     let D=punto(Q,G*j,.012*U,-U*(.018+.012*j))
     arco(B,R,D,.0009*U,0x84953b);R=D
     const u=U-j*.009,W=s(u,.49,.94)*(k===70?.012:k===69&&V?.009:.007),F=s(u,.03,.34)*(1-s(u,.39,.61))
     if(F)flor({...b,m:B},D,j,.004*F,k===69?0xab615f:0xc7d485)
     if(!W)continue
     const p=add(D,y,-W),h=W*(k===70?1.24:1)
     B.huevo(p,W,h,W,mix(0x7caa4b,c,s(u,.62,.91)),k===70?19:9,(q,u,a)=>k===70&&cos(10*a)>.75?0xe4dc95:undefined)
     B.huevo(add(p,y,-h),W*.22,W*.16,W*.22,0x492b1d,6)
    }
   }
  }
 }
}
export function modelar(b){
 const k=Number(b.e.clave.slice(1))
 if(k<30)bajo(b,k)
 else if(k<=62)fragaria(b,k)
 else if(k<=65)perenne(b,k)
 else arbusto(b,k)
}
