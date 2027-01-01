import {writeFileSync} from 'node:fs'

// Una capa periódica por tejido. RG pendiente tangente, B pigmentación
// y sombra de cavidades, A rugosidad. Las coordenadas están en píxeles.
const W=96,H=160,tau=2*Math.PI
const {sin,cos,abs,max,min,round}=Math
const indice=(x,y)=>(x+W)%W+W*((y+H)%H)
const byte=x=>max(0,min(255,round(x*255)))
const datos=new Uint8Array(W*H*4*8)
const altura=new Float32Array(W*H),tono=new Float32Array(W*H)
let estado=7435
function azar(){
 estado=(Math.imul(estado,1664525)+1013904223)>>>0
 return estado/4294967296
}
function marca(x,y,rx,ry,h,c,inclinacion=0){
 for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){
  const d=1-i*i/(rx*rx)-j*j/(ry*ry)
  if(d<=0)continue
  const k=indice(x+i,y+j+round(i*inclinacion))
  altura[k]+=h*d*d
  tono[k]+=c*d
 }
}
// Herbáceo, pubescente, lenticelas, corteza, caña anillada,
// crasa con cicatrices, pecíolo estriado y epidermis de cactus.
const rugosidad=[.54,.84,.46,.89,.74,.64,.43,.53]
for(let tipo=0;tipo<8;tipo++){
 const madera=tipo===3,anillos=tipo===4,crasa=tipo===5
 const fibra=[.09,.14,.06,.32,.13,.038,.19,.045][tipo]
 for(let j=0;j<H;j++){
  const v=tau*j/H
  for(let i=0;i<W;i++){
   const u=tau*i/W,k=i+W*j
   const x=u+(madera?.09:.021)*sin(2*v+3*u+.6*cos(4*u-v))
   const fino=.52*sin(23*x+.43*sin(5*u+v))+.32*cos(35*x+sin(v))+.16*sin(9*x)
   const grano=azar()-.5
   altura[k]=fibra*fino+grano*(madera?.32:.064)
   tono[k]=.5+fibra*(fino*.52+.18*sin(7*x+v))+grano*(madera?.15:.045)
   if(anillos){
    const vueltas=6
    const surco=abs(sin(v*vueltas*.5+.21*sin(3*u+v)+.08*cos(5*u-2*v)))
    const d=max(0,1-surco*3)
    altura[k]+=.65*d
    tono[k]+=.19*d-.11*max(0,1-abs(surco-.38)*6)
   }
  }
 }
 // Fisuras del súber de las crasas maduras. Distancia a la frontera
 // entre las dos células más próximas, incluyendo las vecinas del borde.
 if(crasa){
  const centros=Array.from({length:60},()=>[azar()*W,azar()*H])
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   let a=Infinity,b=Infinity
   for(const [x,y] of centros){
    const u=abs(x-i),v=abs(y-j)
    const d=min(u,W-u)**2+min(v,H-v)**2
    if(d<a){b=a;a=d}else if(d<b)b=d
   }
   const borde=max(0,1-(Math.sqrt(b)-Math.sqrt(a))*.59)
   altura[j*W+i]-=.5*borde
   tono[j*W+i]+=.23*borde
  }
 }
 for(let n=0;n<160;n++)marca(azar()*W|0,azar()*H|0,1,1,-.17,-.075)
 if(tipo===1||madera)for(let n=0;n<(madera?88:310);n++){
  const x=azar()*W|0,y=azar()*H|0,r=3+round(azar()*(madera?24:5))
  for(let j=0;j<r;j++){
   const u=j/r,k=indice(x+round((madera?1.6:1)*sin(u*3+n)),y+j)
   const f=4*u*(1-u)
   altura[k]+=f*(madera?-.65:.23)
   tono[k]+=f*(madera?-.29:.13)
  }
 }
 if(tipo===2||tipo===7||crasa){
  for(let n=0;n<(crasa?8:48);n++){
   const x=crasa?(n*37)%W:azar()*W|0,y=crasa?n*20:azar()*H|0
   const r=crasa?10:1+round(azar()*2),h=crasa?5:2
   marca(x,y,r+1,h+1,-.46,-.2,.14)
   marca(x,y,r,h,.79,.49,.14)
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const k=i+j*W,p=4*(tipo*W*H+k)
  const dx=altura[indice(i+1,j)]-altura[indice(i-1,j)]
  const dy=altura[indice(i,j+1)]-altura[indice(i,j-1)]
  datos[p]=byte(.5-.5*dx)
  datos[p+1]=byte(.5-.5*dy)
  datos[p+2]=byte(tono[k])
  datos[p+3]=byte(rugosidad[tipo]-.25*altura[k]+.1*(azar()-.5))
 }
}
// Generar fuera del juego. Conservar 6 bits por canal excepto en
// las pendientes suaves, donde importa el punto neutro.
for(let i=0;i<datos.length;i++)if(i%4>=2)datos[i]&=252
writeFileSync(new URL('../src/estudio/mapasTallos.json',import.meta.url),JSON.stringify(Buffer.from(datos).toString('base64'))+'\n')
