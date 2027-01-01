import {v,y,polar,offset as at,curva as S,tinta as mix,cos,sin,PI,tau,abs,max,min} from './malla.js'
import {oro,tira,eje} from './organos.js'

// Las inserciones usan la poligonal exacta del tallo, incluso a distancia.
function rama(m,fn,n,w,c,fin=.6,k=7){
 const f=eje(n,fn)
 m.tallo(f.path,w,c,w*fin,k)
 return f
}
const dir=(x,z,a)=>v().addScaledVector(x,cos(a)).addScaledVector(z,sin(a))
const frente=(az,el)=>at(v(),polar(az),cos(el),y,sin(el))
function plano(n){
 const X=y.clone().cross(n).normalize(),Y=n.clone().cross(X)
 return a=>dir(X,Y,a)
}
function superficie(m,U,K,fn){
 m.banda(U,2*K+1,(u,_,i)=>fn(u,i/K-1),false)
}

// Cada lóbulo tiene un nervio. El borde avanza por sectores entre las
// puntas y los senos continuos de una sola lámina palmada.
function palma(b,p,a,L,grado,edad,juvenil){
 const {m,estres:sed}=b
 const est=grado*.58-.44-sed*.33
 const D=frente(a,est),E=polar(a+PI/2),N=frente(a,est+PI/2)
 const k=juvenil?1:2,h=2*k+1,salto=juvenil?.93:.75
 const U=[10,8,5][m.lod],K=[6,4,2][m.lod]
 const coloc=(u,j)=>{
  const l=max(-k,min(k,Math.round(j))),x=j-l
  const s=abs(j)/(k+.5),fin=S(s,.84,1),c=cos(PI*x)
  const ext=(.26*(1-fin)+.74*max(0,c)**1.87)*(1-.105*l*l)*u
  const suav=1-.15*s,theta=j*salto
  const lado=.24+.76*grado
  return at(p,D,L*ext*cos(theta),E,L*lado*ext*sin(theta),N,L*ext*(.12-.29*ext+.088*c*c+.05*sin(a+u*4+j*1.7)+s*s*(.78-.74*grado))*suav)
 }
 const C=mix(0x235736,0x84b53c,.68-.52*edad)
 superficie(m,U,h*K,(u,s)=>{
  const j=s*h/2
  m.punto(coloc(u,j),mix(C,0xa7cd61,.065*u+.084*abs(s)+.025*sin(47*j+u*7)),.86+.12*cos(6.28*j))
 })
 if(m.limbo(a,'abanico',edad))return
 for(let j=-k;j<=k;j++){
  const linea=rama(m,u=>coloc(u,j),U,L*.0082,0x96b55b,.05,5)
  if(!m.lod)for(let l=1;l<=3;l++)for(let s of [-1,1]){
   const u=l/5
   m.tallo([linea(u),coloc(u+.1,j+s*.06),coloc(u+.27,j+s*.13)],L*.0029,0x80a452,L*.0004,3)
  }
 }
}

// Corona con dos niveles de filamentos tricolores, tejidos desde el
// receptáculo. La longitud y el arco cambian a medida que se abre la flor.
function pasion(b,m,o,N,R,abre,cuaje){
 const {variante:V}=b,d=plano(N),K=m.lod
 const despl=abre*(1-S(cuaje,0,.6)*.8),marchita=S(cuaje,.02,.52),r=R*(1-.85*S(cuaje,.19,.8))
 const bractea=mix(0x5a9338,0x88743c,marchita)
 m.huevo(o,R*.172,R*.172,R*.172,bractea,12)
 for(let i=0;i<3;i++){
  const t=i*tau/3
  superficie(m,6,2,(u,k)=>m.punto(at(o,N,-R*(u*.26+.02+.058*k*k),d(t),R*u*.44,d(t+PI/2),R*k*.17*sin(PI*u)),bractea,.78+.2*u))
 }
 if(cuaje<.96){
  const blanco=V?0xfffef7:0xfffcee
  for(let i=0;i<10;i++){
   const a=i*PI/5+.22,sep=!(i%2),D=d(a),E=d(a+PI/2)
   const A=.19+1.17*(1-despl)-1.22*marchita+(sep?-.05:.08)+.03*sin(a*4)
   const lon=r*(sep?1:.91),W=r*(sep?.236:.197),F=frente(0,0)
   F.copy(N).multiplyScalar(cos(A)).addScaledVector(D,-sin(A))
   const P=(u,k)=>{
    const amp=sin(PI*u)**.52*(.61+.7*u)
    return at(o,D,lon*u*cos(A)+r*.11*sin(PI*u)*(1-despl),N,lon*(u*sin(A)-.13*sin(PI*u)*despl+(sep?-.04:.035)),E,k*W*amp,F,W*(.17+.06*sin(a+13*u))*k*k*amp)
   }
   superficie(m,[14,9,6][K],[6,3,2][K],(u,k)=>{
    const c=mix(blanco,sep?0xaac892:0xffdfb5,(sep?.29:.17)*(1-u)+(sep?.19:0)*k*k)
    m.punto(P(u,k),mix(c,0xa57c46,marchita),.87+.12*u+.016*cos(k*20))
   })
   m.floral()
   if(sep&&!K){
    m.tallo(tira(11,u=>P(u,0)),r*.013,0xcbdc9e,r*.005,4)
    m.tallo([P(.96,0),at(P(1,0),N,-.041*r,D,.051*r)],r*.016,bractea,r*.001,4)
   }
  }
  for(let capa=0;capa<2;capa++){
   const n=(capa?[30,22,15]:[72,48,27])[K]
   for(let i=0;i<n;i++){
    const a=tau*(i+.5*capa)/n,D=d(a),E=d(a+PI/2)
    const length=(capa?.255:.54+.043*sin(i*1.77))*r
    const ejeF=eje([9,7,5][K],u=>at(o,D,.101*r+u*length*despl,N,r*(.064+u*(capa?.17:.097)+.11*sin(PI*u)+.31*u*(1-despl)+.031*sin(9*u+i)*u),E,r*(.022*sin(i+u*11)*u+.051*u*u)))
    const inicio=m.col.length
    const seg=max(3,4-2*K)
    m.filamento(ejeF.path,r*(capa?.012:.014),0xffffff,r*.007,4)
    for(let j=inicio;j<m.col.length;j+=3){
     const u=Math.floor((j-inicio)/(3*seg))/(ejeF.path.length-1)
     const banda=V?mix(0xbbc9a4,0xfffef3,S(u,.03,.31)):mix(mix(0x401252,0xfffbeb,S(u,.21,.31)),capa?0x4a2173:0x4645db,S(u,.48,.57))
     const col=mix(banda,0xb18451,marchita)
     m.col[j]*=col.r;m.col[j+1]*=col.g;m.col[j+2]*=col.b
    }
   }
  }
 }
 // El ovario conserva la inserción del androginóforo durante el cuaje.
 const base=at(o,N,R*(.328-.16*cuaje)),centro=at(base,N,R*(.116+.29*cuaje))
 m.tallo([o,base,centro],R*.072,0xb8cc65,R*.047,10)
 const tam=R*(.09+.28*cuaje)
 m.huevo(centro,tam,R*(.115+.343*cuaje),tam,mix(0x8abb42,0xfe9224,S(cuaje,.44,.96)),22,undefined,[d(0),N,d(PI/2)])
 const etapa=1-S(cuaje,.02,.56)
 if(etapa>.001){
  for(let i=0;i<5;i++){
   const a=i*tau/5+.24,D=d(a),E=d(a+PI/2)
   const q=at(base,D,R*.31*despl*etapa,N,R*etapa*(.085-.102*despl))
   m.filamento([base,at(base,D,R*.125*despl*etapa,N,R*.055*etapa),q],r*.024,0xc0cc5a,r*.019,7)
   const W=R*etapa
   m.antera(q,W*.102,W*.032,W*.047,0xe3b338,11,undefined,[E,N,D])
   if(!K)m.tallo([at(q,E,-W*.08,N,W*.025),at(q,E,W*.08,N,W*.025)],W*.007,0xfbe676,W*.007,5)
  }
  for(let i=0;i<3;i++){
   const a=i*tau/3+.48,D=d(a)
   const p=at(centro,N,R*.085),q=at(p,D,R*.232*despl*etapa,N,R*.138*etapa)
   m.filamento([p,at(p,D,R*.094*despl*etapa,N,R*.129*etapa),q],r*.033,0x812859,r*.022,7)
   m.disco(q,r*.053,r*.034,r*.057,0x681349,12,undefined,[d(a+PI/2),N,D])
  }
 }
}
function enredadera(b){
 const {t,m,r,parte,estres:sed}=b
 const wood=S(t,1,5.4),w=.00196+.00124*wood
 // Los nudos basales pertenecen al esqueje, los siguientes se despliegan en orden.
 const altura=.064+.356*S(t,1.2,5.9)
 const tronco=rama(m,u=>{
  const l=altura*u
  return v(.62*l*sin(17*l)*(.64+.36*cos(l*10))-.09*l,.99*l-.24*sed*l*u*u,.034*sin(l*19)-.072*l)
 },[42,32,22][m.lod],w,mix(0x759839,0x8d7144,wood),.45,9)
 m.huevo(v(),w,.73*w,w,0xcbba83,11)
 m.huevo(tronco(1),w*.52,w*.68,w*.52,mix(0xc8ac6d,0x9aba4b,wood),9)
 for(let i=0;i<=10;i++){
  const h=.052+.0356*i
  if(altura<h)continue
  const g=i===0?1:S(altura,h,h+.059),mad=i===0?1:S(altura,h+.024,h+.11)
  if(g<.002)continue
  const p=tronco(h/altura),a=i*2.565+2.98+.26*r(i),C=mix(0x608536,0xa3c648,1-mad)
  const rad=(1-.43*h/altura)*w
  m.huevo(p,rad*1.24,rad*1.5,rad*1.24,C,8)
  const L=g*(i===0?.038:.075+.021*r(12+i))
  const inicioHoja=m.pos.length/3
  const petalo=rama(m,u=>at(p,polar(a),L*u*.45,y,L*(.52*u-.215*u*u+.36*u*(1-g)-.22*sed*u)),6,g*.00129,C,.76)
  for(let s of [-1,1]){
   const q=petalo(.59),lat=polar(a+s*PI/2)
   m.huevo(at(q,lat,.00124*g),.00098*g,.00135*g,.00098*g,0x8ba82c,7)
   superficie(m,6,2,(u,k)=>m.punto(at(p,polar(a+s*.79),.014*g*u,y,g*.004*k*sin(PI*u),lat,g*(.006*u-.002*k*sin(PI*u))),0x73a046))
  }
  palma(b,petalo(1),a,L,g,mad,i===0)
  m.foliar(inicioHoja,'h'+i)
  if(i>0){
   const aa=a+.92,D=polar(aa),E=polar(aa+1.57),l=(.056+.04*r(31+i))*g
   const volutas=u=>Math.max(0,(u-.38)/.62)*tau*(1.4+1.4*mad)
   rama(m,u=>at(p,D,l*(u-.28*u*u),E,l*.092*sin(volutas(u)),y,l*(.45*u+.092*(cos(volutas(u))-1))),[34,24,16][m.lod],g*.00092,0x729837,.28,5)
  }
  if(i!==3&&i!==6&&i!==8)continue
  const principal=i===6,antigua=i===3,ini=antigua?4.31:principal?4.73:5.19
  const f=S(t,ini,ini+.89)
  if(f<.002)continue
  const M=principal?parte:m,N=frente(antigua?1.01:principal?1.34:1.92,.23+.17*r(i+18))
  const ped=rama(M,u=>at(p,N,.095*f*u,y,f*(.046*u-.027*u*u-.015*u*sed),v(1,0,0),f*u*(antigua?.042:principal?.012:-.027)),8,.00149*f,0x56823a,.86)
  if(principal)b.ancla=ped(.34)
  pasion(b,M,ped(1),N,f*(principal?.046:.041),S(t,ini+.53,ini+1.36),S(t,antigua?6.4:principal?7.1:7.68,antigua?7.46:principal?8.06:8.85))
 }
}
export function modelar(b){
 const n=Number(b.e.clave.slice(1))
 if(n===101)return enredadera(b)
 if(n<=97)return helechos(b,n===97)
 return orquidea(b,n)
}

// Frondas. La base se abre primero. El extremo restante sigue enrollado
// en el plano definido por el último tramo desplegado del raquis.
function helechos(b,abanico){
 const {m,parte,r,t,color,estres:sed,variante:V}=b,K=m.lod
 const adulto=S(t,.5,6.1),soros=S(t,5.55,7.75)
 const ejeB=rama(m,u=>v((u-.5)*(.02+adulto*.043),.005+u*.003+.0034*sin(8*u),.004*sin(9*u)),9,.008,0x644c2e,.76,10)
 m.huevo(v(),.009,.009,.009,0x846037,11)
 for(let s of [0,1])m.huevo(ejeB(s),.008,.008-.002*s,.008-.002*s,0x785328,9)
 for(let j=0;j<21;j++){
  const p=ejeB(j/21)
  m.huevo(at(p,polar(j*oro),.006),.004,.007,.004,j%2?0x79582b:0x9f743e,7)
 }
 const ca=abanico?0x312120:0x668343
 for(let i=0;i<(abanico?9:11);i++){
  const g=S(t+.99,.34+i*.543,2.99+i*.543)
  if(g<.002)continue
  const M=i===2?parte:m,a=i*oro+1.25+.3*r(i),E=polar(a+PI/2),D=polar(a)
  const p=ejeB(.076+.85*r(100+i))
  const L=g*(abanico?.222:.326)*(i===0?.63:.75+.33*r(42+i))
  const A=1.37+.11*sin(a),F=-(.14+g*(.56+1.43*r(30+i)+(abanico?0:.33*V))+.69*sed)
  const inicioHoja=M.pos.length/3
  const stem=rama(M,u=>at(p,D,L*(sin(A+F*u)-sin(A))/F,y,L*(cos(A)-cos(A+F*u))/F),[32,18,12][K],abanico?.00118:.0017,ca,.37,6)
  if(i===2)b.ancla=stem(.145)
  if(g<1){
   const W=(1-g)*(.007+.006*sin(PI*g)),T=frente(a,A+F),N=frente(a,A+F+PI/2)
   const q=stem(1)
   rama(M,u=>at(q,T,W*sin(11*u)*(1-.86*u),N,W*((1-.86*u)*cos(11*u)-1)),[27,16,10][K],.33*W,0x97ae35,.57)
  }
  const C=mix(color,0xc9d746,.41-.39*g+.12*r(60+i))
  const n=abanico?10:42
  for(let j=0;j<n;j++){
   const s=j%2?1:-1,u=.22+.758*j/n,k=S(g,.08+.72*j/n,.27+.73*j/n)
   if(k<.002)continue
   const base=stem(u),T=frente(a,A+F*u),N=frente(a,A+F*u+PI/2)
   const lateral=dir(E,T,s===1?.19:PI-.19)
   const long=k*(.55+.45*g)*(.31+sin(PI*u)**.68)*(i===0?.72:1)
   if(abanico){
    const L=.062*long
    const raquis=rama(M,w=>at(base,lateral,L*w,T,L*(.3*w+.3*w*w),N,L*.12*w*w),6,.00061*k,ca,.38,5)
    for(let x=0;x<6;x++){
     const origen=raquis(.24+.15*x),ang=x===5?.39:x%2?1.17:-.85
     const d=dir(lateral,T,ang),H=dir(lateral,T,ang+1.57)
     const tam=.018*k*(.69+.43*r(55+i*60+j*6+x))*(.69+.31*g)
     const q=at(origen,d,.006*k)
     M.tallo([origen,q],.00028*k,ca,.00019*k,4)
     const loc=(h,l)=>{
      const len=h*tam*(1-(.074+.11*h)*Math.pow(.5+.5*cos(l*PI*4),6))
      return at(q,d,len*cos(l*.73),H,len*sin(l*.73),N,len*(.34-.34*h+.12*l*l))
     }
     superficie(M,K?2:3,[7,4,2][K],(h,l)=>M.punto(loc(h,l),C,.72+.18*h+.081*cos(4*PI*l)))
     M.limbo(`f${i}.${j}.${x}`,'plana',k)
     if(!K&&soros>.03&&i<5){
      for(let z of [-.71,-.22,.22,.71])M.tallo([at(loc(.92,z-.09),N,-.00016),at(loc(.92,z+.09),N,-.00016)],.00048*soros,0x8a6132,.00038*soros,4)
     }
    }
   }else{
    const L=.037*long,W=.0059*k*(.85+.36*sin(j*7))
    const loc=(h,z)=>at(base,lateral,L*h,T,L*(.24*h+.087*h*h)+z*W*sin(PI*h)**.56*(1.45-.89*h+.072*cos(7*PI*h)),N,L*(.093*h+.123*sin(PI*h)+.069*z*h))
    superficie(M,[8,5,4][K],K?1:2,(h,z)=>M.punto(loc(h,z),C,.79+.07*h+.12*abs(z)))
    const mapa=M.limbo(`f${i}.${j}`,'plana',k)
    if(!K){
     if(!mapa)rama(M,h=>loc(h,0),6,.00025*k,0x9aab52,.22,3)
     if(soros>.02&&i<3)for(let z of [-.56,.56])for(let l of [.26,.43,.6]){
      const w=.00064*soros
      M.huevo(at(loc(l,z),N,-.00036),w,w*.67,w,0x94602e,4,undefined,[T,N,lateral])
     }
    }
   }
  }
  M.foliar(inicioHoja,'f'+i)
 }
}

// Los tres géneros comparten simetría bilateral y el labelo inferior.
// La amplitud de los segmentos y sus patrones son propios de cada flor.
function flor(b,m,o,p,n,tam,hora){
 if(hora<.002)return
 const D=n===100,B=n===99,N=frente(p,.18),d=plano(N),K=m.lod
 const g=S(hora,0,.53),ab=S(hora,.29,1.15),vieja=S(hora,1.97,2.86)
 const R=tam*g*(1-.36*vieja)
 const c=mix(mix(0x95b453,b.color,ab),0xa38158,vieja)
 m.huevo(o,R*.19,R*.195,R*.202,c,8)
 const A=[1.57,3.69,-.55,.24,2.9,-1.57]
 for(let j=0;j<6;j++){
  const a=A[j],lab=j===5,pet=j===3||j===4,U=d(a),E=d(a+PI/2)
  const L=R*(lab?B?1.05:D?.84:.59:pet?1:.91)
  const W=R*(lab?B?.56:D?.47:.23:pet?B?.235:D?.389:.584:B?.21:.29)
  const face=(1-ab)*1.28+(lab?.48:pet?.22:.023)-vieja*.81
  const loc=(u,k)=>{
   const amp=lab&&B?(.25+.94*S(u,.27,.71)):pet&&!B?.86+.39*u:1
   const ondula=.08*sin(19*u+a+k*2)
   const l=L*u*(lab&&B?1-.11*cos(PI*k)*u:1)
   const ancho=W*k*(sin(PI*u)**(lab?.39:.585))*(amp+(B?ondula:0))
   const curva=W*(k*k*(lab?.76:.17)+ondula*(.18+.55*k*k))*sin(PI*u)
   return at(o,N,l*sin(face)+curva+.25*R*(1-ab)*sin(PI*u)+(lab?.21:pet?.06:0)*R*S(u,0,.24),U,l*cos(face),E,ancho)
  }
  superficie(m,B?[8,6,4][K]:[14,9,6][K],B?[4,2,1][K]:[7,4,2][K],(u,k)=>{
   let color=c
   if(D)color=lab?mix(0x52103a,0xffefdb,S(u+.39*k*k,.58,.73)):mix(0xfef6e9,c,S(u,.42,.96))
   else if(B)color=mix(c,0x73341e,lab?.74*(1-S(u,.19,.29)):S(cos(u*17+2*k)+.55*cos(8*k-5*u),.18,.88)*S(u,.05,.31)*(1-S(u,.65,.92)))
   else if(lab)color=mix(0xffb520,c,S(u+.26*k*k,.32,.77))
   m.punto(loc(u,k),mix(color,0x9c7841,vieja*.76),.81+.16*u+.025*sin(12*k))
  })
  m.floral()
  if(lab&&!B&&!D)for(let s of [-1,1]){
   const q=loc(.9,.66*s)
   rama(m,u=>at(q,U,R*.21*u,E,R*.21*u*s,N,R*.23*u*u),6,R*.021,0xfff9e6,.33,5)
   m.huevo(at(o,E,s*R*.163,N,R*.25,U,R*.12),R*.087,R*.147,R*.115,0xfff8f0,10,undefined,[E,U,N])
  }
 }
 m.filamento([o,at(o,N,R*.38)],R*.118,0xffde8e,R*.089,8)
 m.disco(at(o,N,R*.365),R*.097,R*.087,R*.077,D?0xfffbdf:0xf9b115,8)
}
function orquidea(b,n){
 const {t,m,parte,r,estres:sed}=b,K=m.lod
 const P=n===98,B=n===99,adulto=S(t,.3,5.5),largo=P?.17:B?.224:.109
 const hoja=(o,a,L,W,A,g)=>{
  if(g<.003)return
  const f=-(.36+.76*g+.36*sed),e=A+.61*(1-g)
  const col=mix(P?0x244d34:B?0x547936:0x457a3b,0xa8c853,.32*(1-g))
  const loc=(u,k)=>{
   const h=e+f*u,amp=g*W*sin(PI*u)**(P?.38:.62)
   return at(o,polar(a),g*L*(sin(h)-sin(e))/f,y,g*L*(cos(e)-cos(h))/f+amp*(.25*abs(k)+.06*k*sin(9*u)),polar(a+PI/2),amp*k)
  }
  const inicioHoja=m.pos.length/3
  superficie(m,[24,14,8][K],[7,4,2][K],(u,k)=>m.punto(loc(u,k),col,.82+.125*u+.069*abs(k)+.02*cos(k*19)))
  if(!m.limbo(a,'plana',g))rama(m,u=>loc(u,0),[24,14,8][K],g*.00117,0x80a354,.09,6)
  m.foliar(inicioHoja,a)
 }
 const base=rama(m,u=>v(.005*sin(2*u),(.014+.021*adulto)*u,.007*u),8,.008,0x7e9b47,.83)
 for(let i=0;i<7;i++){
  const g=S(t+1.94,i*.59,i*.59+2.96)
  if(!g)continue
  const a=i*oro+1.7,p=base(.11+.078*i)
  const line=rama(m,u=>at(p,polar(a),g*.098*u,polar(a+PI/2),g*.013*sin(9*u),y,g*(.019*sin(PI*u)-.053*u*u)),[18,12,8][K],g*.0032,0xc2cfba,.77)
  m.huevo(line(1),.00267*g,.0034*g,.00267*g,0x80a656,8)
 }
 if(P){
  for(let i=0;i<6;i++){
   const g=S(t+2,i*.99,i*.99+2.16)
   hoja(base(.16+.158*i),i*PI+.33*sin(i*3.7),largo*(.38+.62*adulto),.037*(.46+.54*adulto),.49+.127*i,g)
  }
 }else{
  for(let i=0;i<3;i++){
   const g=S(t+1.45,.97*i,2.84+1.07*i)
   if(!g)continue
   const a=.4+i*oro,d=polar(a),L=g*(B?.083:.274)*(i===2?.74:1)
   const p=base(.042)
   const cane=rama(m,u=>at(p,d,L*(u*(B?.51:.31)+.06*sin(PI*u)),y,L*u),18,g*(B?.01:.007),0x669245,.61,9)
   if(B){
    const dir=cane(1).sub(p).normalize(),x=polar(a+PI/2)
    m.huevo(cane(.48),.014*g,.55*L,.023*g,0x84a246,14,undefined,[x,dir,x.clone().cross(dir)])
    for(let s of [-1,1])hoja(cane(.96),a+s*1.41,largo,.017,1.19,g)
   }else for(let j=0;j<8;j++){
    const u=.195+.114*j,q=cane(u),W=g*(.0086-.003*u)
    m.huevo(q,W,.0048*g,W,0x9ba545,8)
    if(i===2||j>=6||i===0&&j<2)hoja(q,j*PI+a,largo,.016,.79,g)
    if(i===2||j<2||j>=6)continue
    const M=(i===0&&j===4)?parte:m,f=S(t,4.17+.111*j,5.43+.111*j)
    if(!f)continue
    const ped=rama(M,h=>at(q,polar(a+.7),.028*f*h,y,.009*f*h),5,.00154*f,0x8c9e61,.76)
    if(M===parte)b.ancla=ped(.32)
    for(let k=0;k<2;k++){
     const az=1.33+(k?.61:-.54)+.13*i
     const z=at(ped(1),polar(az),.027*f,y,f*(k?.015:-.009))
     M.tallo([ped(1),z],.0012*f,0x91a257,.00086*f)
     flor(b,M,z,az,n,.026,t-4.66-.122*j-.09*k-.15*i)
    }
   }
  }
 }
 if(!P&&!B)return
 const g=S(t,2.82,5.52)
 if(!g)return
 const spike=rama(m,u=>at(base(P?.43:.21),y,g*(P?.372:.465)*(u-.28*u**6),v(1,0,0),g*(.026*u+.189*u**3),polar(1.79),g*.043*sin(PI*u)),[29,19,12][K],g*.0026,0x635239,.44)
 for(let i=0;i<(B?8:6);i++){
  const M=i===2?parte:m
  const z=spike((B?.478:.536)+i*(B?.071:.087)),a=1.42+(i%2?.96:-.97)
  const f=S(t,3.8+.134*i,5.03+.132*i)
  if(!f)continue
  const line=rama(M,u=>at(z,polar(a),f*(P?.056:.077)*u,y,f*(.046*u-.032*u*u)),7,.00163*f,0x74854b,.64)
  if(M===parte)b.ancla=line(.31)
  for(let j=0;j<(B?4:1);j++){
   const s=B?.38+j*.203:1
   const az=P?1.36+(i%2?.38:-.36):a+(j%2?.75:-.76)
   const q=at(line(s),polar(az),.016*f,y,.009*f)
   M.tallo([line(s),q],.00098*f,0x87a157,.00084*f,5)
   flor(b,M,q,az,n,P?.041:.016,t-4.58-.152*i-.093*j)
  }
 }
}
