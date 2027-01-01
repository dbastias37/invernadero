import {embrion} from './organos.js'
// Perfiles en mm. Radio, altura, costillas, aréolas por hilera, radios,
// extensión de espina, hijuelos, diámetro floral, tubo y botones.
import {v,y,offset,polar,curva,tinta,PI,tau,sin,cos,max,min,abs} from './malla.js'

// Púa triangular de base ancha. El detalle alto usa una sección adicional
// en los ganchos, pelos y espinas curvas, sin instanciar una malla por púa.
function pua(m,p,a,w,L,c,curvaDir){
 const i=m.pos.length/3
 m.punto(offset(p,w,-L),c,.75);m.punto(offset(p,w,L),c,.85)
 if(curvaDir){
  const q=offset(p,a,.55,curvaDir,.5)
  m.punto(offset(q,w,-L*.62),c,1.12);m.punto(offset(q,w,L*.62),c,1.26)
  m.punto(offset(p,a,1,curvaDir,-.32),c,1.42)
  m.ind.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)
 }else{
  m.punto(offset(p,a,1),c,1.3)
  if(m.lod===0&&L>.00045){
   m.punto(offset(p,w.clone().cross(a).normalize(),L*1.4),c,.96)
   m.ind.push(i,i+3,i+2,i+3,i+1,i+2)
  }
  m.ind.push(i,i+2,i+1)
 }
}

function semilla(b,k){
 const {m,e,t}=b,[a,h,d]=e.mm.map(n=>n*.0005),u=curva(t,.82,1.71)
 const astro=k===1||k===2
 const base=v(a*u*.31,.79*h,0),C=k===5||k===7||k===9||k===1?0x54382a:0x281f1e
 const k0=curva(t,.06,.57)
 embrion(m,v(),base,h*.26*k0)
 m.banda(21,32,(z,A)=>{
  const f=sin(z*PI),xx=cos(z*PI),i=f*cos(A),j=f*sin(A)
  const borde=curva(-i,.61,.94),brillo=.83+.16*cos(A*14+21*z)*sin(z*27*PI)
  m.punto(offset(base,v(a*(xx+.14*i),h*(i+borde*(astro?.51:.3)+.13*xx),d*j*(1+.19*xx)),1),tinta(C,0xc08e57,borde*.73),brillo)
 })
 m.huevo(offset(base,y,-h*.66),a*.38,h*.14,d*.27,0x977456,12)
}

function reproductor(b,k,o,ang,fase,escala,index){
 const {m,parte,e,t,variante:V}=b
 const [,,,,,,,diam,tubo]=e.perfil
 const mam=k>=5&&k<=7,long=k===3||k===4||k>17,basal=k===11
 const p=polar(ang),l=polar(ang+PI/2)
 const axis=offset(v(),p,long?.79:basal?.95:mam?.51:.21,y,long?.66:basal?.33:.97).normalize()
 const retro=axis.clone().cross(l),T=t-fase
 const abrir=curva(T,5.21,5.86)*(1-.72*curva(T,6.1,6.67))
 const marchita=curva(T,6.17,6.84),u=curva(T,4.73,5.72)*(1-curva(T,6.34,6.93))
 const L=escala*tubo*.001*u,D=escala*diam*.0005*u
 if(u>.001){
  const C=V?e.otro:e.color,tono=tinta(C,0x8d6133,marchita)
  const centro=offset(o,axis,L),r=D*(k===16?.45:.19)
  m.banda(10,12,(q,a)=>{
   let radio=r*(.8+.23*cos(5.4*q)+.83*q*q)
   m.punto(offset(o,axis,L*q,l,radio*cos(a),retro,radio*sin(a)),tinta(0x658343,tono,q*q*.77),.92+.08*sin(a*6))
  })
  for(let j=0;j<(long?24:7);j++){
   let a=j*2.4,q=j/(long?26:8)
   const dir=offset(v(),l,cos(a),retro,sin(a))
   const pie=offset(o,axis,L*q,dir,r*.81)
   pua(m,pie,offset(v(),axis,r*1.36,dir,r*.86),dir.clone().cross(axis),r*.56,long?0x9d6245:0x77864f)
  }
  const count=(mam?12:long?30:23)-(m.lod*3)
  for(let j=0;j<count;j++){
   const a=j*2.3999632,layer=j/count,dir=offset(v(),l,cos(a),retro,sin(a))
   const cw=dir.clone().cross(axis),c=layer<.24&&long?tinta(tono,0xc75b40,.47):tono
   const largo=D*(1-.33*layer),kA=abrir*(k===16?.46:1.01)
   const n=m.lod?3:5
   m.banda(m.lod?5:9,n,(q,_,ii)=>{
    const z=ii/(n-1)*2-1,f=max(0,sin(PI*q))**.69
    const ext=r*(.92+q*.19)+largo*q*(kA*(1.03-layer*.44)-.065)+f*D*.09
    const alto=largo*q*(1.21-.91*kA*(1-layer*.7)+.22*sin(PI*q))+.07*D*f*z*z
    m.punto(offset(centro,axis,alto,dir,ext,cw,largo*z*f*(.2+q*.17)),tinta(c,k===2?0xc8520c:0xffc04a,(1-q)**3*.83),.92+.10*z*z+.1*q)
   },false)
  }
  if(abrir>.23){
   const n=m.lod?7:18
   for(let j=0;j<n;j++){
    const a=tau*j/n,fin=offset(centro,axis,D*(.43+.087*sin(a*7)),l,D*.19*cos(a),retro,D*.19*sin(a))
    m.tallo([centro,fin],.016*D,0xffe39c,D*.011,3)
    m.huevo(fin,.038*D,.059*D,.038*D,0xf9b838,4)
   }
   m.tallo([centro,offset(centro,axis,D*.59)],.041*D,0xffeead,.036*D,5)
  }
 }
 // El fruto crece en el ovario basal y conserva el cáliz seco.
 const cuaje=curva(T,6.13,6.95)
 if(cuaje>0){
  const B=index?m:parte
  const radio=escala*(k>17?.028:mam?.0033:long?.014:k===11?.0037:.0083)*cuaje
  const H=radio*(mam?2.65:k===16?2.2:1.31)
  const c=tinta(0x779553,e.tintas[2],curva(T,6.35,7)),cen=offset(o,axis,H*.88)
  B.huevo(cen,radio,H,radio,c,18,(q,z,A)=>{
   q.x*=1+.17*q.y;q.z*=1+.17*q.y
   return tinta(c,0x63331d,.32*curva(T,7.3,8)+.13*cos(7*A))
  },[l,axis,retro])
  for(let j=0;j<8;j++){
   const a=tau*j/8,dir=offset(v(),l,cos(a),retro,sin(a))
   pua(B,offset(cen,axis,.88*H,dir,.17*radio),offset(v(),axis,.42*radio,dir,.25*radio),dir.clone().cross(axis),radio*.16,0x725335)
  }
  if(!index)b.ancla=cen.clone()
 }
}

export function modelar(b){
 const {m,t,e,r,variante:V,estres}=b,k=Number(e.clave.slice(1))-61
 if(t<2.09)semilla(b,k)
 if(t<=.85)return
 const [radio,altura,nR,rows,radiales,esp,brotes,,,flores]=e.perfil
 const [piel,pin]=e.tintas,lod=m.lod
 const mam=k>=5&&k<=7,astro=k===1||k===2,chil=k>=12,alto=k>=18,lanoso=k===6||k===7
 const cap=k===0||k>=12&&k<=15
 const globe=k===1||k===2||k===8||k===11
 const N=k===1&&V?4:k===4&&V?8:nR
 const ram=brotes+(V&&[6,13,14].includes(k)?2:0)
 const mad=curva(t,1.87,5.68)
 const brote=.0027*curva(t,.85,2.18)*(1-mad)
 const C=tinta(tinta(0x8db24d,piel,curva(t,1.87,3.68)),0x896745,estres*.34)
 const P=V?({5:0xe2b14f,9:0xe4b64b,10:0xfff8d7,15:0xe4bd73,17:0x98918b}[k]||pin):pin
 const juvenil=curva(t,1.7,4.41)
 const H0=altura*.001*mad+2.15*brote,R0=(radio*.001*mad+brote)*(1-.14*estres)
 const S=esp*.001*mad*(V&&k===0?.59:V&&k===7?1.78:V&&k===15?1.24:1)
 for(let idx=0;idx<=ram;idx++){
  const broteLateral=m.pos.length/3
  const secundario=idx>0,A=idx*tau/ram||0
  const u=secundario?curva(t,3.1+.84*r(301+idx),5.84+.49*r(25+idx)):1
  if(u<.001)continue
  const scale=secundario?u*(.53+.31*r(860+idx)):1
  const R=R0*(alto&&secundario?u*.89:scale),H=H0*scale*(secundario?.82+.2*r(idx):1)
  const surgente=alto||k===5||k===10
  const surge=secundario?R0*(surgente?.58:.43):0
  const inicio=secundario?H0*(alto?.063:k===5?.036:.101):0
  const abrir=alto?k===18?3.2+(V?1.34:0):4.7+(V?1.86:0):k===5?1.57:k===14&&V?1.31:1.09
  const d=polar(A+.092),rise=secundario?abrir*R0*u:0
  const perfil=q=>{
   const inclinacion=k===10?H*q*.142:0
   const dx=rise*(!surgente?.78+.18*q:k===19?sin(q*1.57):curva(q,0,alto?.39:.85))
   return offset(v(inclinacion,0,0),d,surge+dx,y,inicio+H*q)
  }
  const altoRel=H/R,ext=min(1,1.75/altoRel),angulo=q=>k===11?q*1.66:mam?q*1.17:.018*sin(PI*q*2)
  const rel=q=>{
   let x=min(1,min(q,1-q)*2/ext)
   return max(0,1-(x-1)**2)**(globe?.61:k===1?.43:.47)
  }
  const fuerza=(mam?.033:k===1?.42:k===2?.065:k===8?.19:k===11?.044:k===12?.064:k===9?.195:.118)*juvenil
  // Espinas, areolas y epidermis consultan el mismo radio. Deformar
  // sólo el anillo después de generarlo dejaría las púas fuera del tallo.
  const asimetria=m.piel?.forma?.volumen||0,fase=r('costilla'+idx)*tau
  const dist=(q,theta)=>{
   const cost=cos(N*theta),crest=max(0,(cost+1)*.5)**(k===1?1.66:k===2?.37:1)
   const nudo=k===8||k===14||k===17||k===11
   const sesgo=1+asimetria*juvenil*4*q*(1-q)*sin(theta+fase+1.4*q)
   return R*sesgo*rel(q)*(1-fuerza*(1-crest)+(nudo?.055*crest*cos((q-.094)/.819*rows*tau):0)*juvenil)
  }
  const punto=(q,theta)=>offset(perfil(q),polar(theta+angulo(q)),dist(q,theta))
  const divs=lod===2?3:lod===1?4:astro?12:6
  const capas=(k===8||k===17||k===14||k===11?rows*6:alto?44:25)
  m.banda(Math.round(capas*[1,.7,.5][lod]),N*divs,(q,a)=>{
   const sombra=.89+.1*cos(a*N)*juvenil+.053*sin(3*q*PI+a*5)
   m.punto(punto(q,a),C,sombra*(.72+.28*curva(q,0,.28)))
  })
  m.limbo(idx,'epidermis',u,{...m.ultima,modelada:true})
  if(astro&&lod<2){
   const motas=(k===1?795:V?905:249)*(1-.78*lod)
   for(let j=0;j<motas;j++){
    const a=r(j+2001)*tau,q=.09+r(j+4109)*.87,o=punto(q,a),w=R*(.004+.015*r(j+25))*juvenil
    const l=polar(a+1.57),i=m.pos.length/3
    m.punto(offset(o,l,-w),0xdfe3cb);m.punto(offset(o,l,w),0xf5f1d6);m.punto(offset(o,y,w*1.6),0xf0efd7)
    m.ind.push(i,i+1,i+2)
   }
  }
  if(cap){
   const p=perfil(1),felt=k===15?0xc07934:k===12?0x76513a:k===0?0xfce7a0:0xb28b61
   const W=R*(k===0?.33:.25)*juvenil
   m.huevo(offset(p,y,-W*.17),W,W*.39,W,felt,14)
   for(let j=0;j<42/(1+lod);j++){
    let a=2.39996*j,u=W*.9*r(j+322)
    m.huevo(offset(p,polar(a),u,y,W*.08),W*.14,W*.12,W*.14,felt,5)
   }
  }
  if(t>1.69){
   for(let i=0;i<N;i++)for(let j=0;j<rows;j++){
    const mod=13*i+7*j+idx
    if((lod===2&&mod%3===1&&!astro)||(lod===1&&secundario&&mod%4===0))continue
    const q=(k===8?.19:.084)+(k===8?.75:.864)*(j+.15+(i%2)*(mam?.46:.19))/max(1,rows-.5)
    const a=i*tau/N,vec=polar(a+angulo(q)),lado=polar(a+angulo(q)+PI*.5)
    const arriba=1-curva(1-q,0,ext*.44)-.55*(1-curva(q,0,ext*.36))
    const normal=offset(v(),vec,1-abs(arriba)*.71,y,arriba).normalize()
    const tang=normal.clone().cross(lado)
    const f=juvenil*min(1,rel(q)*1.43)*(k===8?.64:1)
    let o=punto(q,a)
    const inicioHoja=m.pos.length/3
    const tam=f*min(R*.91*PI/N,H*.5/rows)
    if(mam||k===11||k===8){
     const centro=offset(o,normal,tam*.14,y,k===8?-tam*.36:0)
     m.huevo(centro,tam*.91,tam*.98,tam*.91,lanoso?tinta(C,0xece9cc,.52):C,secundario?4:7)
     o=offset(o,normal,tam*(k===8?.74:1.03))
    }
    const lana=tam*(k===4?.72:k===2?.91:lanoso?.74:astro?.49:.31)
    if(!secundario&&lod===0||astro||k===4||lanoso)
     m.huevo(o,lana,lana*.91,lana,k===15?0xdd9845:lanoso?0xfffcf6:0xe1d3af,astro||k===4?10:4)
    let n=k===12&&V?2:radiales
    if(n>3)n=max(3,Math.round(n*(secundario?.64:1)*[1,.66,.39][lod]))
    for(let j=0;j<n;j++){
     const a=j*tau/n+mod*1.77,vert=offset(v(),lado,cos(a),tang,sin(a))
     const largo=S*scale*f*(.73+.43*r(j+mod))
     const dir=offset(v(),normal,k===12?.92:j===0&&!mam?.86:mam?.24:.47,vert,j===0&&!mam?.39:.87).multiplyScalar(largo)
     const ancho=largo*(k===0?.073:k===12?.076:lanoso?.076:k===5?.095:k===10?.055:.046)*(1+.37*lod)
     const curvaDir=k===17?y.clone().multiplyScalar(-largo*.72):k===7?normal.clone().multiplyScalar(largo*.74):null
     pua(m,o,dir,vert.clone().cross(normal),ancho,P,curvaDir)
     if(k===6&&lod===0&&!secundario){
      for(let h=1;h<=2;h++)for(let signo of [-1,1]){
       const lado2=vert.clone().cross(normal)
       pua(m,offset(o,dir,h*.27),offset(v(),dir,.29,lado2,largo*.19*signo),lado2,ancho*.61,0xfffdf2)
      }
     }
    }
    if(k===9){
     const largo=S*f*1.47
     pua(m,o,offset(v(),normal,largo*.76,y,-largo*.78),lado,largo*.115,P,normal.clone().multiplyScalar(largo*.96))
    }
    m.foliar(inicioHoja,'a'+idx+'.'+i+'.'+j,'Espinas')
   }
  }
  if(secundario)m.foliar(broteLateral,'b'+idx,'Brote')
  if(t>4.72&&!secundario){
   const lat=k===3||k===4||k===11||alto
   for(let j=0;j<flores;j++){
    const a=tau*Math.round(N*(.137+j/flores))/N
    const q=k===11?.23+j*.03:alto?.76-j*.17:lat?.71:mam?.891:1-ext*(k===0?.052:.029)
    const p=punto(q,a)
    if(mam)p.y+=min(R*.91*PI/N,H*.5/rows)*.73
    reproductor(b,k,p,a+angulo(q),j?.04+.2*r(j+163):0,1-j*.023,j)
   }
  }
 }
}
