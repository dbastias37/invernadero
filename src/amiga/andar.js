// Longitudes en cm. Los eventos se calculan por apoyo, sin ruido por fotograma.
// El índice de paso también permite repetir un tramo a cualquier frecuencia.
const {sin,cos,PI,floor,min,max,imul}=Math,tau=2*PI
const sat=x=>min(1,max(0,x)), mezcla=(a,b,t)=>a+(b-a)*t
const r=x=>{x=sat(x);return x*x*(3-2*x)}
function detalle(n,canal){
 let a=imul((n|0)^0xa3ec9b51,0x9e3779b1)+imul(canal,0x85ebca77)
 a=imul(a^(a>>>16),0x7feb352d)
 a=imul(a^(a>>>15),0x846ca68b)
 return ((a^(a>>>16))>>>0)/2147483648-1
}
function lento(n,canal){
 const m=floor(n)
 return mezcla(detalle(m,canal),detalle(m+1,canal),r(n-m))
}
// Ritmo dirigido por el interés de Amiga. Los cambios de intención duran
// varias pisadas. Si otra escena controla el desplazamiento se respeta su v.
export function cadencia(c,drive=1){
 const gesto=.49*(drive-.922)
 const pausa=r((lento(.49*c+1.11,21)-.15)/.78)
 return min(1.164,max(.815,1.039+gesto+.096*lento(c*.63+.26,11)+.058*sin(2.1*c-.44)-.104*pausa))
}
// Distancia de apoyo definida en la pista, en coordenadas del suelo. Las
// delanteras guían el recorrido y las traseras siguen con la misma tendencia.
function marca(n,i){
 const ant=i<2, iz=i&1,s=iz?1:-1,j=2*n+iz
 const grupo=ant?j:j-2
 const deriva=.34*lento(grupo*.38+.28,2)
 const abre=.21*lento(grupo*.47-1.2,1)
 const retraso=detalle(j,8)*.014+detalle(j,ant?7:9)*.009
 // En 3_03, F26 → F44 → F59. Un paso puede durar un poco más
 // que el opuesto sin que se pierda la secuencia lateral de cuatro tiempos.
 const sesgo=s*(.012+.012*sin(.97*n+.15))
 const llega=n+.5*iz+(ant?.254:0)+retraso+sesgo
 const carga=.625+.024*detalle(j,ant?3:4)+.014*lento(.64*j,5)
 const alcance=.57*detalle(grupo,13)+.31*detalle(j,i+24)+.18*s
 const x=deriva+s*abre+detalle(j,ant?15:16)*.24
 return {llega,carga,x,alcance,
  giro:s*.018+.046*detalle(j,i+32)+deriva*.051,
  alza:1+.152*detalle(j,ant?12:14)-.053*lento(.56*j,5),
  curva:detalle(j,ant?18:19)}
}
export function andar(fuerza,c,largo,olfato){
 // La espalda no se mueve como una barra. La cadera, el centro del lomo
 // y los hombros se desplazan con retardos diferentes.
 const pulso=tau*c, tranco=2*pulso, arco=lento(.74*c+.41,6)
 const busca=lento(.46*c-.25,22), interes=r((lento(c*.61+.48,17)-.1)/.84)
 const peso=fuerza*(.97+.126*arco+.071*sin(.79*c))
 const costado=sin(pulso-.65)
 const alza=cos(tranco-.66)
 const curva=(.31*sin(pulso-1.53)+.17*busca)*(1-.8*olfato)
 const pecho=fuerza*(.29*sin(pulso-1.6)+.36*busca)
 const cadera=fuerza*(.33*sin(pulso+.72)-.14*busca)
 const perfil=fuerza*(1-.86*olfato)*(.48*arco+.27*cos(tranco-1.78)+.29*interes)
 // Una mirada lateral anticipa la trayectoria de la mano que va a entrar.
 const miraPaso=lento((2*c+.60)*.38+.28,2)
 const mirar=fuerza*(.137*lento(.81*c+.18,22)+.128*miraPaso+.032*sin(pulso-1.15))
 const nariz=fuerza*(.021*sin(tranco-.27)-.093*interes+.053*busca)
 const nuca=fuerza*(.25*cos(tranco-1.53)+.22*arco-.51*interes)
 function pisada(i,b){
  const ant=i<2,s=(i&1)?1:-1
  let n=floor(c-(i&1)*.5-(ant?.254:0)),a=marca(n,i)
  if(c<a.llega)a=marca(--n,i)
  let d=marca(n+1,i)
  if(c>=d.llega){a=d;d=marca(n+2,i)}
  const u=c-a.llega,libre=d.llega-a.llega-a.carga
  const w=sat((u-a.carga)/libre)
  const arco=sin(PI*w)**2
  // Derivada nula en los dos extremos. Sólo se corrige la dirección
  // durante el vuelo y se mantiene la orientación del pie al cargar peso.
  const avance=r(w+.041*d.curva*arco)
  const L=largo
  const z=(ant?.34:-.38)*(1-olfato)+L*(a.carga*.5-u)+a.alcance+avance*(L*(d.llega-a.llega+(d.carga-a.carga)*.5)+d.alcance-a.alcance)
  const v=w+.044*d.curva*arco
  const alto=sin(PI*v)**2*(1+.32*sin(tau*v))*d.alza*(1-.162*olfato)
  const carpo=r(v/.30)*(1-r((v-.38)/.51))
  const fase=u/(d.llega-a.llega)
  const x=mezcla(a.x,d.x,avance)+s*((ant?-.96:.19)+arco*(.74+.26*d.curva))
  b.apoyo=fuerza>=.999 ? w===0 : fuerza<.001 ? b.apoyo : w===0&&b.apoyo
  b.u=mezcla(b.u,fase,fuerza)
  b.desplazamiento=mezcla(b.desplazamiento,z+(ant?.04:-.36),fuerza)
  b.separacion=mezcla(b.separacion,x,fuerza)
  b.levantar=mezcla(b.levantar,alto,fuerza)
  b.alto=mezcla(b.alto,alto*(ant?3.26:3.72),fuerza)
  b.flex=mezcla(b.flex,carpo,fuerza)
  b.angulo=mezcla(b.angulo,(1-.081*olfato)*carpo*((ant?.712:.38)+.071*d.curva)-.216*arco*r((w-.38)/.39),fuerza)
  b.rumbo=mezcla(a.giro,d.giro,avance)*fuerza
  b.escapula=mezcla(b.escapula,sin(tau*(fase-.46))*(.99+.107*d.curva),fuerza)
  // Deslizamiento de la escápula sobre las costillas y descarga tras el apoyo.
  b.hombro=fuerza*((ant?.48:.33)*cos(tau*(fase-.84))-.27*sin(PI*sat(u/a.carga))**2)
  b.lado=s*fuerza*((ant?.21:.13)*sin(tau*(fase-.42))+.11*arco)
  return b
 }
 return {pisada,fuerza,c,pecho,cadera,perfil,mirar,nariz,nuca,
  balance:costado*peso,vertical:alza*peso,curva:curva*fuerza,
  roll:.022*(1-.78*olfato)*fuerza*sin(pulso-1.79),cola:fuerza*(.09*sin(pulso-1.44)+.12*busca),
  punta:fuerza*(.16*arco-.19*interes+.13*sin(1.7*c))}
}
