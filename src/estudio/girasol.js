import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max} from './malla.js'
import {eje} from './organos.js'
import {hoja} from './hojas.js'
export function girasol(b){
 const {t,m,r,base,f}=b,oro=2.39996323,alto=f.cultivar===1,cobre=f.cultivar===2
 const u=curva(t,1.86,5.96),fl=curva(t,4.8,6.45),ab=curva(t,5.68,6.72),peso=curva(t,6.95,8)
 const H=(alto?1.23:.53)*u*(1+.36*(b.elongacion-1)),R=(alto?.091:.072)*fl
 const a=.48+.54*(1-curva(t,4,5.75))*sin(t*2.6),d=polar(PI/2-a),x=polar(-a),theta=.16+1.04*curva(t,5,6.57)+.89*peso
 const normal=offset(v(),y,cos(theta),d,sin(theta)),up=offset(v(),y,sin(theta),d,-cos(theta))
 const P=eje(22,k=>offset(base,y,H*k-H*.058*k**12*(ab+peso),d,H*(.015*sin(k*PI)+k**8*(.026+.071*ab+.068*peso))))
 const end=P(1),col=tinta(0x739337,0xb09346,peso)
 if(u)b.talloPrincipal(P.path,.009*u,col,.005*u,11)
 for(let j=0;j<16;j++){
  let z=j<6?Math.floor(j/2)*2:j,k=.06+z*.052,az=j<6?.22+Math.floor(j/2)*PI/2+j*PI:oro*j
  const g=curva(t,1.9+z*.205,3.2+z*.205),p=P(k),l=(.042+.11*curva(t,2.3,5.1))*(1-.52*curva(j,7,16))*(alto?1.32:1)
  if(!g)continue
  let q=offset(p,polar(az),l*.35*g,y,l*g*(.23-.2*peso))
  const inicioHoja=m.pos.length/3
  m.tallo([p,q],.003*g,col,.0017*g)
  hoja(b,'h'+j,q,az,l,l*.41,-.27+.69*k-.69*peso,tinta(tinta(0x396428,0x799d32,k),0xa78136,peso*(1-k*.54)),'girasol',g,.23)
  m.foliar(inicioHoja,'h'+j)
 }
 if(!fl)return
 const ini=m.pos.length/3
 const radial=a=>offset(v(),x,cos(a),up,sin(a))
 const O=offset(end,normal,R*.23),D=(k,a)=>offset(O,radial(a),R*k,normal,R*(.22-.2*k*k))
 m.huevo(O,R,R*.24,R,0x68822a,24,null,[x,normal,up])
 // Las brácteas y las lígulas comparten la orientación del cuello.
 for(let j=0;j<66;j++){
  const br=j<22,h=j-22,az=br?j*tau/22:h*tau/44,dir=radial(az),side=radial(az+PI/2)
  const apertura=curva(ab,br?0:.07+.16*(j%2),br?.77:1),seco=curva(t,7.05+.29*r(j),7.91)
  const ang=br?1.95-2.7*apertura:1.81-1.78*apertura-seco*(.78+.57*r(j))
  const len=R*(br?.77:(.75+.31*r(j))*(.68+.32*apertura)*(1-.36*seco))
  const p=offset(O,dir,R*(br?.76:.85),normal,R*(br?-.13:.093))
  const w=R*(br?.2:.138)*(1-.58*seco)
  m.banda(m.lod?5:10,m.lod?3:7,(s,_,i)=>{
   let k=i/(m.lod?1:3)-1,an=Math.pow(max(0,sin(s*PI)),br?.88:.62)
   let q=offset(p,dir,len*s*cos(ang),normal,len*(s*sin(ang)+.105*sin(PI*s)+.058*k*k*an+.035*sin(6*s+j)*s),side,w*an*k+len*.048*s*s*sin(j*5))
   let color=br?tinta(0x48672a,0x87a131,s):tinta(tinta(cobre?0x711f11:0xe18007,cobre?0xee8626:0xffd323,s*1.65),0x9e6023,seco)
   m.punto(q,color,.87+.12*r(j)+.09*(1-k*k))
  },false)
  if(!br)m.floral()
 }
 const N=[510,240,100][m.lod],w=R*.94/Math.sqrt(N)
 for(let i=0;i<N;i++){
  const k=Math.sqrt((i+.4)/N)*.94,az=i*oro,sign=1-k
  const flor=curva(t,6.1+sign*.87,6.38+sign*.87),grano=curva(t,6.47+sign*.88,6.91+sign*.88)
  const sector=Math.floor((az%tau)*8/tau)
  if(b.cortes.has('grano'+sector)){
   if(!m.lod)m.huevo(D(k,az),w*.66,w*.3,w*.66,0xb69750,4,null,[x,normal,up])
   continue
  }
  let color=tinta(tinta(0x4c351d,0xf4a716,flor),r(i)>.68?0x50331d:0x251b13,grano)
  const centro=D(k,az),h=w*(1+.55*flor-.41*grano)
  if(grano>.94)m.huevo(centro,w,h,w,color,5,null,[x,normal,up])
  else if(flor>.15&&!m.lod){
   // Cada flósculo abre una boca pentagonal antes de formar el aquenio.
   const boca=flor*(1-grano)
   m.tubo(3,5,(u,a)=>{
    const r=w*(u===0?.12:u===1?.21:.86)
    const z=h*(u===1?1-.45*boca:3*u-1)
    m.punto(offset(centro,normal,z,x,r*cos(a),up,r*sin(a)),color,u===1?.71:1)
   })
  }else m.disco(centro,w,h,w,color,5,null,[x,normal,up])
 }
 m.organo('capitulo',O,ini,{foco:O.toArray(),longitud:R*4})
}
