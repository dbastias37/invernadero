import {v,y,offset,polar,azar,curva,tinta,cos,sin,PI,tau,max,min,abs} from './malla.js'
const borde={girasol:12,lechuga:7,tagete:8,tomate:6,papa:4,lavanda:2,crasa:1}
function afecciones(b,id){
 return b.sintomas.filter(s=>s.severidad01>0&&(s.organo===id||(!s.organo&&id===b.destino(s.tipo))))
}
export function hoja(b,id,p,a,l,w,inclinacion,c,forma,g=1,curvaExtra=0){
 if(g<=.0001||l<1e-9||b.cortes.has(id))return
 const {m,r,f}=b, ini=m.pos.length/3
 const carnosa=forma==='crasa',lechuga=forma==='lechuga',sol=forma==='tomate',lav=forma==='lavanda'
 const lista=afecciones(b,id)
 const valor=tipo=>max(0,...lista.filter(s=>s.tipo===tipo).map(s=>s.severidad01*(s.activo===false?.55:1)))
 const Fe=valor('hierro_inaccesible'),N=valor('nitrogeno_bajo'),pulgon=valor('pulgon'),solFuerte=valor('exceso_luz')
 const defecto=b.datos.get(id),torsion=defecto?.torsion??(r(id+'tor')-.5)*.62
 a+=.15*(r(id)-.5)
 l*=g*(.91+.17*r(id+'l'))*(defecto?.apertura01??1)
 w*=g*(.54+.46*g)
 const giro=f.girar===id?(f.giroHoja??PI):0
 const dir=polar(a),lat=polar(a+PI/2),ang=inclinacion+.73*(1-g)-b.hipoxia*.46
 const co=cos(ang),si=sin(ang),eje=offset(v(),dir,co,y,si)
 const up=offset(v(),y,co,dir,-si)
 const turgencia=(carnosa?.28:lav?.082:.023)*w
 // Mantener el perfil longitudinal y el nervio central de cada foliolo.
 // En la tienda las láminas angostas no necesitan doce divisiones transversales.
 const estrecha=['petalo','bractea','tagete','lavanda'].includes(forma)
 const anchoMedio=f.macetaReal&&!m.laminas?(estrecha?2:4):6
 const Nfilas=[lechuga?70:sol?24:carnosa?16:forma==='girasol'?38:16,14,5][m.lod],mitad=[lechuga?9:['petalo','bractea','tagete'].includes(forma)?3:5,anchoMedio,2][m.lod], M=2*mitad
 const detalle=m.laminas&&!['bractea','petalo'].includes(forma)
 if(detalle&&m.lod<2)m.laminas.push({b:ini,n:Nfilas,m:M+2,doble:true,carnosa})
 // En Lactuca la apertura cambia el radio, manteniendo el orden de las capas.
 // La separación angular del nudo y el límite del abanico impiden que las
 // dos hojas siguientes se alcancen. A partir de la tercera separa la altura.
 const roseta=lechuga&&b.radioRoseta
 const angulo=roseta?.06+.061*Number(id.slice(1)):0
 const radio=roseta?l*cos(angulo):0
 const pendiente=roseta?Math.tan(angulo)-.26*b.hipoxia:0
 const arco=(carnosa?.21:lechuga?.33:.13)+curvaExtra
 const base=tinta(tinta(c,0xe1cb64,N*.84),0xf4d74d,Fe)
 function punto(u,k=0,z=1){
  let f0=max(0,sin(PI*u))
  let an=f0**(carnosa?.55:lav?.31:lechuga?.48:.75)
  if(lechuga)an*=.42+1.09*u
  if(carnosa)an*=.42+1.22*u
  if(forma==='girasol')an*=1.43-.95*u+.042*sin(24*PI*u)
  if(sol)an*=.87+.18*sin(7*PI*u)
  // Una ondulación necesita más de dos muestras en la vista de recorrido.
  const frecuencia=lechuga?3.85+torsion*2:borde[forma]||2
  const fase=lechuga?torsion*9+.69*sin(11*u+k):0
  const ondeo=sin(frecuencia*tau*u+k*1.6+fase)
  an*=1+ondeo*(lechuga?.047:sol||forma==='tagete'?.13:.018)
  if(detalle&&!carnosa)an*=1+(lechuga?.013:.022)*k*k*sin((borde[forma]||3)*2*tau*u+k)
  if(roseta){
   if(!u)return p.clone()
   const borde=k*k,frente=cos(giro)
   const R=radio*u*(1-borde*(.075-.033*ondeo)*sin(PI*u))
   const abanico=.79*Math.tanh(w*an/(.79*R))
   const azimut=k*abanico*frente+torsion*.14*u
   // A igual distancia del tallo la curvatura es común. El rizado y
   // el espesor quedan dentro de una franja proporcional a ese radio.
   const rizo=borde*(.034+.031*ondeo+.017*pulgon)+.054*torsion*k
   const cara=frente*(rizo+z*.009*(1-.5*borde))*sin(PI*u)**.48
   const altura=R*(pendiente+.61-.54*R/roseta+cara)
   return offset(p,dir,R*cos(azimut),lat,R*sin(azimut),y,altura)
  }
  let doblez=arco*sin(PI*u)*.52+.11*u*u+(carnosa?.18*u**6:0)
  let altura=w*an*((.13+pulgon*.36+(1-g)*.5)*k*k+(lechuga?.085:.024)*ondeo*k*k)
  if(detalle&&!carnosa)altura+=w*an*(.024*cos((u-.15*abs(k))*14*PI)*abs(k)+.035*Math.exp(-22*k*k))
  altura+=z*turgencia*an*(carnosa?1.38*sqrtPos(1-k*k):1-.5*k*k)
  let t=torsion*u+giro,ancho=k*w*an
  if(!u)return p.clone()
  return offset(p,eje,l*u,up,l*doblez+altura*cos(t)+ancho*sin(t),lat,ancho*cos(t)-altura*sin(t)+torsion*l*.17*u*u)
 }
 // En el recorrido, cada foliolo delgado se ve por ambas caras con
 // el mismo material. El volumen de las crasas y la lupa se conservan.
 const fina=f.recorrido&&m.lod===1&&!carnosa
 if(fina){
  const pequena=lav||forma==='tagete'||['petalo','bractea','caliz'].includes(forma)
  const n=pequena?5:lechuga?14:9,ancho=pequena?3:5
  m.banda(n,ancho,(u,angulo,j)=>{
   const k=2*j/(ancho-1)-1
   let col=base
   if(solFuerte&&u+.24*k>1-.47*solFuerte)col=tinta(base,0x8c4c29,.92)
   if(Fe&&k===0)col=tinta(base,0x478142,Fe)
   m.punto(punto(u,k),col,.68+.32*curva(u,0,.72)+.08*abs(k))
  },false)
 }else if(m.lod===2){
  // Octaedro de copa distante. Los seis extremos proceden del mismo limbo.
  for(const [u,k,z] of [[0,0,1],[.56,-1,1],[1,0,1],[.56,1,1],[.56,0,1],[.56,0,-1]]){
   const col=solFuerte&&u===1?0x9c5724:base
   m.punto(punto(u,k,z),col,z===1?.83+u*.14:.63)
  }
  for(let i=0;i<4;i++)m.ind.push(ini+i,ini+(i+1)%4,ini+4,ini+(i+1)%4,ini+i,ini+5)
 }else m.banda(Nfilas,M+2,(u,angle,j)=>{
  let z=j<=mitad?1:-1,k=(j<=mitad?j:M+1-j)*2/mitad-1
  // Muestrear el contorno elíptico a medio paso. Así hay más puntos
  // cerca del borde y el haz continúa en el envés sin una pared vertical.
  if(carnosa)k=-cos((j+.5)*PI/(mitad+1))
  let col=tinta(base,carnosa?0xcadfda:0xccdd6b,.08+.14*u+.12*abs(k))
  if(carnosa&&u>.89)col=tinta(col,0xe3a093,(u-.89)*6.5)
  if(solFuerte&&u+.24*k>1-.47*solFuerte)col=tinta(col,0x8c4c29,.92)
  if(Fe&&abs(k)<.15)col=tinta(col,0x478142,Fe)
  const luz=carnosa?.925+.075*z*sqrtPos(1-k*k):z<0?.77:1
  m.punto(punto(u,k,z),col,luz*(.63+.35*curva(u,0,.72)+.052*abs(k)+.038*cos(31*u-abs(k)*4)))
 })
 if(carnosa&&m.lod!==2)(m.polos??=[]).push(ini,ini+Nfilas*(M+2),M+2)
 if(forma==='petalo')m.floral(0,!fina)
 const mapa=forma==='petalo'||borde[forma]&&m.limbo(id,fina?'plana':'doble',g)
 if(!fina&&m.lod<2&&m.rejillas)m.rejillas.at(-1).doble=true
 if(!mapa&&!carnosa&&m.lod<2&&l>.001&&(!fina||w>.009)){
  let color=Fe?0x4e882f:tinta(c,0xe8efa4,.51)
  m.tallo(Array.from({length:8},(_,i)=>punto(i/7)),w*(lechuga?.077:.046),color,w*.005,5)
  if((!m.lod||m.lod===1&&w>(fina?.035:.012))&&(lechuga||Fe||sol||forma==='papa'||forma==='girasol'))for(let j=1;j<=5;j++)for(let s of [-1,1]){
   let u=j/7
   m.tallo([punto(u),punto(u+.063,s*.38),punto(u+.144,s*.85)],w*.018,color,w*.002,4)
  }
 }
 m.organo(id,p,ini,{foco:punto(.56).toArray(),punta:punto(1).toArray(),longitud:l,torsion})
 for(let s of lista)marcar(b,id,s,punto,w)
 if(/^h\d+$/.test(id))m.foliar(ini,id)
 if(f.aislarOrgano===id)b.rango=[ini,m.pos.length/3]
}
function sqrtPos(x){return Math.sqrt(max(0,x))}
function marcar(b,id,s,P,w){
 const {m}=b,h=s.severidad01,activo=s.activo!==false,R=k=>azar(s.semilla??b.f.semillaVisual,id+k)
 const plaga=s.tipo==='pulgon',acaro=s.tipo==='acaros',polvo=s.tipo==='oidio'
 if(!(plaga||acaro||polvo))return
 const n=Math.ceil((plaga?10:acaro?65:31)*h),inicio=m.pos.length/3
 if(!activo)for(let j=0;j<n;j++){
  let u=.54+.24*(R(j)-.5),k=.18+.52*(R('k'+j)-.5)
  if(acaro){u=.24+.58*R(j);k=R('k'+j)*1.5-.75}
  const cara=plaga?-1:1,p=P(u,k,cara)
  const radio=min(w*(plaga?.08:acaro?.027:.13),plaga?.00094:acaro?.00038:.004)
  if(m.lod&&j>6)continue
  let ex=P(u+.01,k).sub(P(u-.01,k)).normalize(),ez=P(u,k+.04).sub(P(u,k-.04)).normalize()
  let ey=ez.clone().cross(ex).normalize().multiplyScalar(cara)
  m.huevo(offset(p,ey,radio*.06),radio*1.3,radio*.25,radio,0xa97343,6,null,[ex,ey,ez])
 }
 m.organo(s.tipo+'.'+id,P(.54,.18,plaga?-1:1),inicio,{activo})
}
