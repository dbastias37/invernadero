import {v,y,offset,polar,curva,tinta,cos,sin,PI,tau,max,min} from './malla.js'
import {pedicelo} from './pedicelo.js'
import {lamina,flor,oro,tira,eje} from './organos.js'
export function solanaceas(b){
 const {m,parte,base,j,variante:V,r,t,color}=b,ix=j-12,beren=j===15
 const g=curva(t,1.88,5.92)
 if(!g)return
 const H=[.46,.55,.536,.45][ix]*g,stem=eje(16,u=>offset(base,y,H*u,polar(2.1),.027*g*sin(8*u)))
 m.tallo(stem.path,.009*g,0x507638,.003*g,9)
 const hoja=(o,A,z,k)=>{
  let L=z*(beren?.196:j===14?.135:.126)*(.68+.4*r(k))
  if(!L)return
  const q=offset(o,polar(A),L*.23,y,L*.091)
  m.peciolo([o,q],L*.015,beren?0x775340:0x659036,L*.009)
  lamina({...b,idHoja:k},m,q,A,L,L*(beren?.39:j===14?.34:.267),.55+.43*r(k+52),-1.28,tinta(beren?0x557734:0x2e702a,0x98b337,.37*r(k+11)),beren?'berenjena':'picante')
 }
 for(let k=0;k<7;k++)hoja(stem(.076+k*.091),k*oro,g*curva(t,2+.19*k,3.64+.22*k),k)
 for(let n=0;n<(beren?6:9);n++){
  const a=1.46+n*oro,d=polar(a),h=curva(t,2.72+n*.229,4.61+n*.152)
  if(!h)continue
  const p=stem(.29+n*.079),len=h*(.167+.041*r(n)-n*.008)
  const B=eje(10,k=>offset(p,d,len*k,y,len*(.61*k+.35*k*k)))
  m.tallo(B.path,.0046*h,j===15?0x725843:0x54752c,.0016*h)
  for(let u=0;u<5;u++)hoja(B(.24+.19*u),a+(u%2?1:-1)*(1.21-.14*u),h*(1-.096*u),n*7+u)
  const mat=n===0?parte:m,edad=t-n*.144,boton=curva(edad,4.04,4.73),fruto=curva(edad,4.75,5.92),mad=curva(edad,5.83,6.79)
  if(!boton)continue
  const nodo=B(.67),q=offset(nodo,d,.042*boton,y,-.028*boton-.016*fruto)
  pedicelo(mat,nodo,q,.0029*boton,0x55792c,.21+.09*r(n))
  if(!n)b.ancla=q
  let w=boton*(beren?.026:.014)*(1-curva(edad,4.76,5.14))
  if(w)flor({...b,m:mat},q,a,w,j===14?0x85308e:beren?0xb681d3:0xfff9df,beren?6:5)
  if(!fruto)continue
  const L=(V?[.136,.057,.068,.189]:[.126,.122,.075,.145])[ix]*fruto*(.91+.17*r(n))
  const R=(V?[.012,.023,.034,.028]:[.015,.021,.033,.043])[ix]*Math.sqrt(fruto)
  const curvo=[.24,.14,.054,.107][ix],C=u=>offset(q,y,-L*u,d,L*curvo*u*u,polar(a+PI/2),.039*L*sin(u*5))
  const toned=beren?tinta(0x87ac4e,color,curva(edad,4.74,5.68)):tinta(j===12&&!V?0xcad85a:0x63922e,color,mad)
  mat.banda(mat.lod?14:28,mat.lod?13:26,(u,A)=>{
   let k=max(0,sin(PI*u))
   let shape=[k**.52*(1.36-u*1.05),V?k**.69*(1.43-.91*u):k**.49*(1.16-.61*u),k**.38*(1.12-.19*u),k**.6*(.71+.48*u)][ix]
   let rad=R*shape*(1+(.018+(j===14?.071:.018))*cos(4*A+u*.76))
   mat.punto(offset(C(u),polar(A),rad),toned,.81+.14*cos(A-1)+.085*cos(3*A)*u)
  },true,'fruto')
  for(let z=0;z<6;z++){
   const A=z*tau/6,dir=polar(A),lat=polar(A+PI*.5)
   mat.banda(6,3,(u,_,k)=>mat.punto(offset(q,dir,R*(beren?.87:.83)*u**.56,y,-R*(beren?1.19:.52)*u,lat,(k-1)*R*sin(PI*u)*.28),0x577636),false)
  }
 }
}
function vaina(b,mat,p,a,n,age,gr){
 const {j,r,color,variante:V}=b,ix=j-16
 const L=gr*(V?[.129,.102,.116,.048]:[.157,.096,.176,.056])[ix]*(.88+.22*r(n))
 const rad=gr*[.006,.011,.017,.009][ix],tiraPlana=j===17&&V
 const count=[7,7,V?3:5,V?2:3][ix],d=polar(a),desv=polar(a+PI/2)
 const deep=curva(age,5.28,6.36),sen=curva(age,6.88,7.69)
 const C=k=>offset(p,d,L*(.22*k+.21*sin(PI*k))*(j===18?.48:1),y,L*k*(j===18?-.82:-.93),desv,L*.053*sin(4*k))
 const forma=(k,A)=>{
  const ancho=rad*max(0,sin(k*PI))**.36
  const relieve=.7-.31*cos(k*count*tau)
  return offset(C(k),desv,ancho*sin(A),d,ancho*cos(A)*(tiraPlana?.19:.42+.45*deep*relieve))
 }
 const col=tinta(color,0xc89a54,sen)
 mat.banda(mat.lod?18:42,mat.lod?9:14,(k,A)=>mat.punto(forma(k,A),col,.9+.109*sin(2*A)))
 for(let s of [-1,1])mat.tallo(tira(18,u=>forma(u,PI*s/2)),.00052*gr,tinta(col,0xb2c948,.47),.00027*gr,4)
 mat.tallo([C(1),offset(C(1),d,-.006*gr,y,-.011*gr)],.001*gr,0x716a31,.0001)
 if(!mat.lod&&j===19)for(let h=0;h<76;h++){
  const A=h*oro,p=forma(.07+.87*r(h+33),A)
  mat.tallo([p,offset(p,d,.0017*cos(A)*gr,desv,.0017*sin(A)*gr,y,-.0007)],.000109*gr,0xd3d18c,.00002,3)
 }
}
export function legumbre(b){
 const {m,parte,j,r,t,color,base,variante:V}=b,pea=j===17,haba=j===18,soy=j===19
 const g=curva(t,1.89,6.03),H=[.41,.689,.56,.46][j-16]*g*(V?.91:1)
 if(!g)return
 if(pea)m.tallo([v(-.04,0,-.027),v(-.04,H*1.15,-.027)],.005,0x996338,.004,10,'tutor')
 const p=eje(24,k=>offset(base,y,H*k,polar(pea?2.92:1),g*(.014*sin(17*k)+(pea?.029:0))*k))
 m.tallo(p.path,g*(haba?.008:.0046),0x709235,.0021*g,haba?4:8)
 for(let i=0;i<9;i++){
  const u=curva(t,1.95+i*.33,3.26+i*.31),a=i*oro+.81,d=polar(a),o=p(.084+i*.107),L=u*(pea?.162:haba?.179:.129)
  if(!u)continue
  const P=eje(11,k=>offset(o,d,L*k,y,L*(.36*k+.19*sin(PI*k))))
  m.tallo(P.path,.0022*u,0x729044,.00069*u)
  const pares=pea?2:haba?3:1,verde=pea?0x62925c:haba?0x567954:soy?0x418536:0x42813a
  if(pea)for(let s of [-1,1])lamina(b,m,o,a+s*.56,L*.43,L*.187,.98,-.77,verde,'vaina')
  for(let k=0;k<pares;k++)for(let s of [-1,1]){
   if(!pea&&!haba&&i<2)continue
   let len=L*(pea?.39:haba?.49:.91),q=P(pea||haba?.26+k*.241:.72)
   lamina(b,m,q,a+s*(1.26-.082*k),len,len*(soy?.31:.39),.47+.21*r(i),-.92,tinta(verde,0xbccc69,.21*r(i*5+k)),'vaina')
  }
  if(!pea&&!haba)lamina(b,m,P(1),a,L*.98,L*.36,.66,-1.17,verde,'vaina')
  if(pea){
   const pt=P(1)
   m.tallo(tira(29,k=>offset(pt,d,.044*u*k,polar(a+PI/2),.011*u*sin(17*k),y,.01*u*(1-cos(k*17))+.018*k*u)),.00068*u,0x83b74e,.00027*u,4)
  }
 }
 for(let i=0;i<(soy?6:5);i++)for(let s=0;s<(soy?3:haba?2:1);s++){
  const age=t-i*.23-s*.116,n=i*3+s,a=1.37+i*oro+s*.71
  const u=curva(age,4.16,4.82),o=p(.47+i*.106),q=offset(o,polar(a),(soy?.069:haba?.094:.119)*u,y,.021*u)
  if(!u)continue
  const mat=n===0?parte:m
  mat.tallo([o,q],u*.0019,0x649139,.0013*u)
  if(!n)b.ancla=q
  const f=u*(1-curva(age,4.81,5.19))
  if(f)flor({...b,m:mat},q,a,f*(soy?.006:.015),soy||V&&j===16?0xd5a3e9:0xfffae9,5,'leg')
  const pod=curva(age,4.75,6.23)
  if(pod)vaina(b,mat,q,a,n,age,pod)
 }
}
