import {Malla,v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min,azar} from './malla.js'
import {eje} from './organos.js'
const oro=2.39996323
function limbo(m,p,a,L,W,ang,i,c,vein,curv=.23,floral=false){
 const d=polar(a),s=polar(a+PI/2),n=m.lod?10:i===0?6:28
 function punto(u,k){
  let w=max(0,sin(PI*u))**(i===3?.57:.71)
  if(i<0)w*=.68+u*.74
  if(i===1||i===5)w*=(.51+.35*u+.22*cos((i===1?6:8)*PI*u)+.5*curva(u,.55,.77))*(1+.07*sin(47*u))
  if(i===4)w*=1+.077*sin(26*u)
  if(i===2)w*=1+.15*sin(54*u)
  if(i===3)w*=1.26-u
  const r=L*u*(cos(ang)+.3*curv*u)
  const h=L*u*(sin(ang)-curv*u)+W*w*(.16*k*k+.12*k*sin(5*u+a)+.084*k*k*sin(u*26+a))
  return offset(p,d,r,y,h,s,k*W*w+.045*L*u*u*sin(a*3))
 }
 const cols=m.lod||i===0?3:7
 m.banda(n,cols,(u,_,j)=>m.punto(punto(u,2*j/(cols-1)-1),tinta(c,0xc5d56b,.05+.18*u),.79+.2*u+.1*sin(j*4+a)),false)
 if(floral)m.floral()
 const mapa=floral||m.limbo(a)
 if(i!==0&&!mapa){
  const ejeMedio=eje(16,s=>punto(s,0))
  m.tallo(ejeMedio.path,min(W*.075,.0026),vein,W*.006,5)
  if(!m.lod&&i>0&&i!==3)for(let j=1;j<7;j++)for(let k of [-1,1]){
   let u=.125*j
   m.tallo([ejeMedio(u),punto(u+.064,.49*k),punto(u+.119,.89*k)],min(.00065,W*.022),vein,.00006,4)
  }
 }
 return punto
}
export function copa(b){
 const {m,t,e,r,origen:o,variante,estres}=b,i=e.i
 const cot=curva(t,1.12,2.07)*(1-curva(t,2.75,3.52))
 const L=[.33,.17,.41,.36,.32,.245][i]*(variante&&i===1?1.59:1)
 if(cot){
  let h=.019*cot,base=offset(o,y,h)
  m.tallo([o,base],.0008*cot,i===4?0x9e3841:0x83a62f)
  for(let j of [0,PI]){
   const c=i===1||i===5
   limbo(m,base,j+.24,.022*cot,(c?.012:i===3?.0016:.0031)*cot,.43,-1,0x87aa38,0xa4bb55,.11)
   if(c)limbo(m,base,j-.24,.022*cot,.008*cot,.43,-1,0x87aa38,0xa4bb55,.11)
  }
 }
 const hojas=[9,10,8,23,12,12][i]
 for(let j=0;j<hojas;j++){
  let g=curva(t,1.93+3.72*j/hojas,3.25+3.65*j/hojas)
  if(!g)continue
  const ang=j*oro+.36*r(j+75),k=(.77+.26*r(j))*(1-.37*(j/hojas)**5),l=L*k*g*(.4+.6*curva(t,2.8,6))
  const elev=.83+.61*j/hojas+.11*r(j*3)-estres*.48,curv=.42-.29*j/hojas+estres*.19
  const d=polar(ang),p=eje(16,u=>offset(o,d,l*(cos(elev)*u+.17*u*u),y,l*(sin(elev)*u-curv*u*u)))
  const color=tinta(tinta([0x3d702c,0x5a8734,0x477931,0x47816b,0x336336,0x4a8239][i],0x9eb638,.24*r(j)+.24*j/hojas),0xccab45,estres*.39)
  const vein=i===4?(variante?0xe6ae37:0xb52f51):tinta(color,0xe3ed8a,.45)
  const ini=m.pos.length/3
  if(i===3){
   // Vaina basal del salsifí. La hoja nace directamente en la corona.
   if(m.piel?.ejes)m.tallo([o,p(.032),p(.067)],.0018*g,vein,.0011*g,5)
   limbo(m,o,ang,l,.007*g,elev,i,color,vein,curv)
  }
  else if(i===0||i===2){
   m.tallo(p.path,l*.009,vein,l*.0013)
   let n=i===0?7:4
   for(let k=0;k<n;k++)for(let sid of [-1,1]){
    const u=.34+.58*k/n,A=ang+sid*(1.07-.39*u),q=p(u),len=l*(1.08-u)*(i===0?.43:.37)
    if(i===2)limbo(m,q,A,len,len*.33,elev*.58,i,color,vein,.24)
    else{
     const pt=s=>offset(q,polar(A),len*s*.9,y,len*s*.43)
     m.tallo([q,pt(1)],len*.018,vein,len*.004,4)
     for(let h=0;h<(m.lod?3:6);h++)for(let sign of [-1,1]){
      let x=.16+h*(m.lod?.26:.14),a=A+sign*.87,len2=len*(.4-.23*x)
      const raquis=limbo(m,pt(x),a,len2,len2*.094,.61,0,color,vein,.14)
      if(!m.lod)for(let y1 of [-1,1])limbo(m,raquis(.5,0),a+.61*y1,len2*.54,len2*.077,.54,0,color,vein,.08)
     }
    }
   }
   limbo(m,p(.87),ang,l*.18,l*(i===0?.013:.063),.35,i,color,vein,.14)
  }else{
   const s=i===4?.44:.23
   m.peciolo([o,p(s*.5),p(s)],l*(i===4?.017:.013),vein,l*.009)
   limbo(m,p(s),ang,l*(1-s),l*(i===4?.184:.202),elev-.24,i,color,vein,curv*.72)
  }
  m.organo('hoja'+j,o,ini)
  m.foliar(ini,'h'+j)
 }
}
export function flores(b){
 const {m,t,e,r,origen:o}=b,i=e.i,g=curva(t,7,7.63),s=curva(t,7.68,8)
 if(!g)return
 const H=[.69,.47,.88,.63,.74,.57][i]*g
 for(let j=0;j<(i===3?3:5);j++){
  const a=oro*j,A=offset(o,y,H*.37),p=offset(o,y,H*(1-.24*r(j)),polar(a),j?H*.28:0)
  if(!j)m.tallo([o,A],.005*g,0x79923b)
  m.tallo([A,p],.003*g,0x749239,.0014*g)
  for(let n=0;n<3;n++){
   let origen=A.clone().lerp(p,.18+n*.24),long=H*.13*(1-.21*n)
   if(i===0||i===2)for(let k=0;k<5;k++)limbo(m,origen,a+(k-2)*.44,long,long*(i===0?.035:.098),.62,0,0x619039,0,.21)
   else limbo(m,origen,a+n*oro,long,long*(i===3?.044:.21),.73,0,0x6e9533,0,.21)
  }
  let z=curva(t,7.37+j*.039,7.68+j*.04)
  if(i===0||i===2){
   for(let k=0;k<17;k++){
    let a=k*oro,d=.011*Math.sqrt(k)*z,q=offset(p,polar(a),d*(1-s*.64),y,.034*g-d*.29+s*d)
    m.tallo([p,q],.00069*g,0x7e9133,.00032)
    for(let f=0;f<12;f++){
     let a=f*oro,h=offset(q,polar(a),.003*z*Math.sqrt(f),y,.003*z)
     if(z)m.tallo([q,h],.00034*z,0x82914b,.00016*z,4)
     m.disco(h,.003*z,.0033*z,.003*z,tinta(i?0xf6d534:0xfff9dd,0x977342,s),5)
    }
   }
  }else if(i===3){
   for(let k=0;k<30;k++){
    const d=polar(k*oro)
    limbo(m,p,k*oro,.036*g*(1-.62*s),.004*g,.36+1.1*(1-z),0,tinta(k%3?0x994391:0x704181,0x84613d,s),0,0,true)
    if(s>.01){
     const q=offset(p,d,.024*s,y,.012+.026*r(k)*s)
     m.tallo([p,q],.00071*s,0x987547,.00026)
     for(let h=0;h<9;h++)m.tallo([q,offset(q,polar(h*oro),.008*s,y,.01*s)],.00022*s,0xf7e8bd,.00007,3)
    }
   }
  }else{
   for(let k=0;k<12;k++){
    const d=polar(k*oro),q=offset(p,y,-H*k*.026,d,.022*g)
    m.tallo([p.clone().lerp(A,(H*k*.026+.014*g)/(p.y-A.y)),q],.00077*g,0x8f9a42)
    if(i===4){for(let n=0;n<4;n++)m.disco(offset(q,polar(n*1.57),.002*g),.0027*g,.003*g,.0027*g,tinta(0xa1ad46,0x85653c,s),6);continue}
    let f=z*(1-curva(s,.15+.035*(12-k),.88))
    if(f)for(let n=0;n<4;n++)limbo(m,q,n*1.57+.4,.012*f,.0048*f,.42,0,i===1?0xf4d7ed:0xffd21c,0,.1,true)
    if(s)m.tallo([q,offset(q,d,.029*s,y,.04*s)],s*(i===1?.0037:.0017),0x879643,.00033)
   }
  }
 }
}
