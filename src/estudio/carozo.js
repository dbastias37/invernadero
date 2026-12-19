import {Malla,v,PI,cos,sin,tinta,curva} from './malla.js'
import {tira} from './organos.js'
// Piezas de referencia. Las dimensiones de las veinte muestras se expresan en mm.
// Esta ruta de observación no modifica el método de propagación en vivero.
const muestras=[
 [1.6,.86,.52,0xb68042],[1.8,1.35,1.1,0x96502d],[10,5,3,0xe3c88d],[7,4,2.6,0xd7bd7d],
 [12,6.3,4.4,0xe6d598],[9,4.8,3.6,0xcdb37c],[14,6.3,4.1,0xe6cd96],[7,3.9,2.8,0xd5c393],
 [8,4.6,2.4,0x653927],[8.4,4.1,2.6,0x47271e],[9,4,2.7,0x814127],
 [33,23,17,0xac6434],[22,17,9,0xc8884b],[10,8,6.6,0xcd8d52],[9,8.2,7,0xbc733b],[22,12,7.8,0xb5753b],
 [32,19,12,0xca9153],[38,32,31,0xb48151],[19,16,14,0x854826],[28,31,21,0x79381f]]
export function tipoMuestra(e){
 if(e.muestra)return e.muestra
 const k=Number(e.clave.slice(1))
 return k<82?'Semilla':k<=86?'Carozo':k===87?'Almendra con cáscara':k===88?'Nuez con cáscara':k===89?'Avellana':'Castaña'
}
export function dibujarMuestra(g,e,f){
 const k=Number(e.clave.slice(1)),[L,W,D,c]=muestras[k-71]
 const m=new Malla(f.lod),citrico=k>=73&&k<79,pipa=k<=81,estrias=k===82||k===88,casco=k>=82&&k<=88
 const R=u=>Math.max(0,sin(PI*u))**(k===90?.38:casco?.56:.65)
 const p=(u,a)=>{
  const h=R(u),s=sin(a),b=cos(a)
  const r=h*(pipa?1.32-.7*u:k===90?1.4-.79*u:k===88?1+.044*cos(a*4):1.1-.23*u)
  const surco=estrias?.089*sin(a*10+sin(23*u)*1.43)*cos(u*37+4*a)+.044*cos(a*21-u*42):k===87?.045*sin(20*a)*sin(45*u):.013*sin(9*a+.4*sin(21*u))
  const corte=casco?.08*Math.exp(-155*s*s):citrico?.08*Math.exp(-67*b*b):0
  const amp=(1+surco+corte)*.0005*r
  return v(W*(amp*b+(pipa?.000102:0)*(u*u-.22)),L*.001*u,D*amp*s*(k===90&&s<0?.65:1))
 }
 const n=[69,38,20][f.lod],w=[84,46,24][f.lod]
 m.banda(n,w,(u,a)=>{
  const mancha=k>=89&&u<.21?.63:casco?.056+.056*cos(22*a+11*u):.058+.045*sin(a*7+u*9)
  const base=tinta(c,0xf0d7a2,mancha)
  m.punto(p(u,a),base,.9+.09*cos(a*8+u*PI)+.035*sin(a*57-u*44))
 })
 if(casco)for(let a of [0,PI])m.tallo(tira(n,t=>p(.02+.96*t,a)),W*.000019,0x916039,W*.000008)
 if(pipa){
  const o=p(.084,PI/2)
  m.huevo(o,W*.000092,L*.000049,D*.000059,0xf0d492,16)
  m.tallo(tira(28,u=>p(.084+u*.83,PI/2)),W*.000015,citrico?0xd1ac69:0xac7541,W*.000003)
 }
 if(k===90)for(let i=-3;i<=3;i++)m.tallo([p(.98,0),v(i*.00056,.029+.00046*cos(i),.0005*sin(i))],.00029,0xa36b3f,.00004)
 m.montar(g,tipoMuestra(e))
}
