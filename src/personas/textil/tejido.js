import * as T from 'three'

const {sin,cos,abs,PI,floor,min,max}=Math, tau=2*PI
const fraccion=x=>x-floor(x)
const punto=[0xb82145,0xf76276,0xf99838,0x9e72bc,0x522458,0xb34089,0x211f29,0xfff4dd,0xe8b13d,0x469f6a,0x1c957d,0x176288]
const parches=[0x254d3b,0xece1c4,0x99b49a,0x6c845b]
function motivo(id,manga,u,v){
 const frente=abs(u-.5),lado=min(u,1-u)
 switch(id){
 case 'sueter': {
  if(v<.065&&!manga)return punto[0]
  if(v<.222)return punto[1+(floor(v*32)%2)]
  if(v<.31)return punto[3]
  const pico=abs(fraccion(u*(manga?9:16))-.5)*.065
  if(v<.35+pico)return punto[4]
  if(v<.435)return punto[5]
  if(v<.615)return punto[6+floor(u*(manga?15:32)+.42*sin(100*v))%2]
  if(v<.79)return punto[8]
  if(v<(manga?.9:.939))return punto[9+((floor(u*40)+floor(v*45))%2)]
  return punto[manga?10:11]
 }
 case 'cardigan': {
  if((!manga&&(lado<.039||v<.085))||v>(manga?.888:.944))return 0xf5e9ce
  const i=floor(u*(manga?4:8)),j=floor((v-.056)*4.42)
  return parches[(i+3*j+8)%4]
 }
 case 'polar': {
  if(!manga&&frente<.011)return frente<.0026?0xb18c68:0x9a2031
  if(!manga&&v<.255+.105*cos(12*PI*u)**4)return 0x43824b
  if(v>(manga?.89:.943))return 0xbe2e32
  const k=floor(v*7),x=fraccion(u*(manga?6:11)+.5*(k%2))-.5,y=fraccion(v*7)-.5
  return (x+.19*y)**2*1.7+y*y<.011?0x522532:0xe34338
 }
 case 'poleron': {
  if((v<.08&&!manga)||v>(manga?.89:.91))return 0x533869
  const a=manga?v+.18*cos(u*tau):abs(.25-lado)*3.4-.44*v+.75
  if(a<.292)return 0x654681
  if(a<.397)return 0xffebcf
  if(a<.773)return 0xcc617c
  return manga?0x654681:0x458588
 }
 case 'barril': {
  const a=floor(u*24)%2,b=floor(v*24)%2
  return [0x323236,0x898471,0xe1d7b7][a+b]
 }
 case 'falda': {
  if(v<.065)return 0x394543
  const x=u*tau
  const t=.44*sin(7*x+10*v)+.36*cos(11*x-16*v+2*sin(6*x+21*v))+.2*sin(21*x+32*v+.62*cos(19*x))
  return t<-.42?0x333633:t<-.02?0x565947:t<.39?0x727452:0xa19874
 }
 }
}

function mapa(datos,w,h){
 const map=new T.DataTexture(datos,w,h)
 map.wrapS=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=4
 map.needsUpdate=true
 return map
}

// El dibujo y el relieve se generan una vez en coordenadas de corte.
// Los dos brazos o las dos piernas comparten material durante la prueba.
export function tejer(id,tipo,tela){
 // Atlas único. La discontinuidad UV no corta la superficie física.
 const w=id==='barril'?512:id==='falda'?1024:1536,h=512
 const rgb=new Uint8Array(w*h*4),alturas=new Uint8Array(rgb.length)
 const punto=tipo==='punto'||tipo==='crochet',rizo=tipo==='polar'||tipo==='felpa'
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  const manga=i>=1024,cols=punto?(manga?42:86):(manga?92:176)
  const u=manga?(i-1024)/512:i/min(1024,w),v=j/h
  const tinte=motivo(id,manga,u,v)
  const f=fraccion(sin(i*23.711+j*79.137)*4327.5)
  const X=u*tau*cols,Y=v*tau*(punto?41:124)
  const canale=manga?v>.89:id==='barril'||id==='falda'?v<.064:v<.064||v>.941
  let relieve
  if(canale)relieve=.46*cos(X)+.17*cos(Y)+.37*f
  else if(punto)relieve=.55*cos(Y+3.2*abs(sin(X*.5)))+.25*cos(X)+.2*f
  else if(rizo)relieve=1.45*f-.65+.21*cos(X+Y)
  else relieve=.33*cos(X)*cos(Y)+.16*cos(2*X-Y)+.42*f
  const union=id==='cardigan'&&!canale&&(fraccion(u*(manga?4:8))<.024||fraccion((v-.056)*4.42)<.023)
  const borde=v>.983||union||(!manga&&id==='cardigan'&&min(u,1-u)<.005)
  const luz=(borde?.78:.965)+(punto?.124:rizo?.081:.055)*relieve
  for(let a=0;a<3;a++){
   rgb[k+a]=min(255,max(0,((tinte>>(16-8*a))&255)*luz))
   alturas[k+a]=min(255,max(0,108+91*relieve+(borde?33:0)))
  }
  rgb[k+3]=alturas[k+3]=255
 }
 const map=mapa(rgb,w,h),bumpMap=mapa(alturas,w,h)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,bumpMap,bumpScale:punto?.0024:rizo?.0013:.0006,
  side:T.DoubleSide,roughness:tela.rugosidad,vertexColors:true})
}
