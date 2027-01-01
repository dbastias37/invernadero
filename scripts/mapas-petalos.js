// Mapas lineales, sin perfiles sRGB. Dos capas por tejido de la corola
// o del centro. Una sola muestra para el relieve y otra para la luz.
import {writeFileSync} from 'node:fs'
const W=64,H=96,N=W*H
const datos=new Uint8Array(N*8*7)
const {sin,cos,exp,PI,round,max,min,abs}=Math
const tau=2*PI,byte=x=>round(255*max(0,min(1,x)))
let semilla=321982
function ruido(){
 semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
 return semilla/4294967296-.5
}
const indice=(x,y)=>(x+W)%W+W*((y+H)%H)
for(let tipo=0;tipo<7;tipo++){
 const [rugosa,papila,estria,velo,brillo]=[
  [.47,.047,.105,.52,.58], // satinado
  [.66,.089,.085,.42,.39], // mate
  [.79,.18,.072,.29,.31],  // aterciopelado
  [.32,.026,.062,.25,.8],  // ceroso
  [.56,.067,.21,.69,.48],  // membranoso plegado
  [.81,.12,.02,0,.29],    // disco de flores y espádice
  [.72,.19,.035,.06,.37]  // polen y anteras
 ][tipo]
 const altura=new Float32Array(N)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=i/W,v=j/H,k=indice(i,j),p=8*tipo*N+4*k
  const x=tau*u,y=tau*v
  const haz=x+.044*sin(y+3*x)+.013*cos(3*y-5*x)
  const vena=exp(-8*(1-cos(7*haz)))
  const ramal=exp(-5*(1-cos(14*haz+.9*sin(y-4*x))))
  const grano=ruido(),celula=sin(23*x+.74*cos(8*y))*cos(29*y+.76*sin(5*x))
  const disco=tipo===5,antera=tipo===6
  // Corolitas en filas alternas, con un borde alto y garganta hundida.
  const surco=cos(11*x+.5*PI*cos(7*y))*.5+.5*cos(14*y)
  const anillo=exp(-11*(surco-.43)**2)
  const pliegue=tipo===4?.119*sin(5*x+1.2*sin(3*y+cos(3*x))):0
  const relieve=disco?.29*anillo-.19*max(0,surco):antera?.12*cos(2*x):estria*(vena+.43*ramal+.42*sin(12*haz))+pliegue
  const h=.44+relieve+papila*(celula*.57+grano)
  altura[k]=h
  datos[p+2]=byte(h)
  datos[p+3]=byte(rugosa-.22*relieve+papila*grano)
  datos[p+4*N]=byte(.47+.52*relieve+.055*grano) // albedo relativo
  datos[p+4*N+1]=byte(brillo+.42*relieve+.04*grano)
  datos[p+4*N+2]=byte(velo*(1-.34*vena))
  datos[p+4*N+3]=byte(.99-max(0,.45-h)*(disco?1.38:.5))
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const p=8*tipo*N+4*indice(i,j)
  datos[p]=byte(.5+.61*(altura[indice(i-1,j)]-altura[indice(i+1,j)]))
  datos[p+1]=byte(.5+.61*(altura[indice(i,j-1)]-altura[indice(i,j+1)]))
 }
}
writeFileSync(new URL('../src/estudio/mapasPetalos.json',import.meta.url),JSON.stringify(Buffer.from(datos).toString('base64'))+'\n')
