import {mezcla,luz,tope,oleaje,sin,cos,tau,pi,abs,max,exp} from './talla.js'

export function roseta(g){
 const {n,v,d,e,s}=g
 g.hoja=true;g.brillo=.725
 const cerrada=[4,11,64].includes(n),alc=n===64,morada=n===11||v&&(n===4||alc||n===102)
 const paleta=morada?[0x602345,0xaa3d5d,0xeb9c99]:alc?[0x385827,0x789633,0xc4cc69]:n===4?[0x457c38,0x91b750,0xe6de8e]:[0x357925,0x88b92d,0xd2e663]
 const num=cerrada?22:17
 g.radio=alc?.054:.062
 if(alc)g.tallo([0,-.148,0],[0,.39,0],.113,.206,0x649038)
 for(let i=0;i<num;i++){
  const f=i/num,a=i*2.39996+.172*s
  const alto=(cerrada?1.02+.72*f:.77+.54*sin(pi*f))*(alc?1.18:n===11&&v?1.28:1)
  const anchura=alc?.285*(1-.47*f):(.72-.454*f)*(n===102?.52:n===11&&v?.85:1)
  const tono=mezcla(paleta[0],paleta[1],tope(1.41*f+.083*sin(a*3)))
  const senescencia=(e/3)**1.63*(1-.64*f)
  g.trama(d?28:10,d?26:12,(u,t)=>{
   const b=2*u-1,orilla=abs(b),borde=sin(pi*t)**(cerrada?.74:.412)
   const vol=sin(b*14+2*a+t*4)*.051+sin(21*b-14*t+a)*.041+sin(39*b+6*t)*.018
   const onda=vol*(.24+.76*t)*(cerrada?.14:n===12&&v?1.48:.7)*(.39+.61*borde)
   const feston=n===102?.27:cerrada?.018:n===12&&v?.19:.053
   const w=(cerrada?borde+.016:.105+.88*sin(.61*pi*t)**.77)*anchura*b*(1+feston*sin(t*43+i)*orilla**2)
   const distancia=cerrada?(.085+.883*sin(pi*(t*.938+.014)))*(1-.811*f):(.121+.971*sin(1.94*t+.065))*(1-.92*f)
   const r=distancia+onda-.29*orilla**2*borde*anchura+.158*t*t*senescencia
   const h=(cerrada?alto*sin(t*1.34):alto*(t-.07*sin(t*pi)))+onda*1.3-.109*orilla*borde-.21*t**3*orilla**2*(cerrada?.1:1)-senescencia*t**3*.54
   const vena=max(0,1-orilla*9),rama=max(0,cos(t*39-orilla*7))**6
   const nervio=vena*(.84-.59*t)+rama*.128*(1-orilla)
   let color=mezcla(tono,paleta[2],.52*t+.21*orilla+vol*.9)
   color=mezcla(color,morada?0xffe8c9:0xe3ee99,nervio)
   color=luz(color,.64+.36*t+.1*cos(a*9))
   color=mezcla(color,0x87501d,senescencia*tope(.28+t**3+orilla**6+onda*3))
   return [(r+nervio*.026)*sin(a)+w*cos(a),h,(r+nervio*.026)*cos(a)-w*sin(a),color,.418]
  })
 }
}

export function ramito(g){
 const {n,v,e}=g
 g.hoja=true;g.angulo=.74;g.radio=.059
 const colores={2:0x3e8833,6:0x579924,7:0x439436,8:0x32853e,9:0x78aa45,10:0x52953b,18:0x498634,38:v?0x763659:0x419e31,
  55:0x528444,56:0x819b4a,57:0x507249,58:v?0x6c565a:0x89a382,59:0x3c903c,60:0x87b838,63:v?0x77376b:0x6c9735,65:0x548336,101:0x397938}
 const c=colores[n],hierba=n>=55&&n<=60||n===7||n===8||n===38
 const penca=n===9||n===10||n===18||n===65||n===101
 const tallo=n===65?v?0x997142:0xcb3545:n===101&&v||n===10&&v?0xbb384c:n===9&&v?0xcbd269:penca?0xe1e4b1:0x9eb55d
 const borde=v?({2:.211,6:.59,7:.44,8:.414,59:.251,60:.24}[n]||.11):n===6?.33:n===7?.25:n===8?.165:.086
 const colorHoja=v&&n===60?0xadc643:n===9&&v?0xa4bf33:c
 const num=n===18?2:n===63?5:hierba?5:4
 for(let i=0;i<num;i++){
  const a=i*2.4,h=.495+.145*sin(a*4),r=n===18?(v?.176:.139):penca?.087:n===63?.083:hierba?.022:.037
  const x=.149*sin(a),z=.146*cos(a), apertura=hierba?2.49:penca?1.6:2.21
  g.tallo([x,-.935,z],[apertura*x,h,apertura*z],r,r*.77,n===63?c:tallo,[.027,-.01,.022],7,5)
  if(n===63){
   g.baya([1.59*x,h+.07,1.59*z],[.093,.191,.092],c,8,7)
   for(let l=0;l<7;l++)g.hojaSimple([1.59*x,h-.113+l*.027,1.59*z],l*2.4,.096,.198,.057,luz(c,1.16),.008)
  }else if(n===10||n===18){
   for(let j=0;j<4;j++)g.hojaSimple([x*1.52,h-.24,z*1.52],a+1.57*j,.42,.716,r*.92,c,.094)
  }else if(hierba){
   const finas=n===57||n===56
   const largo=n===57?.38:n===56?.143:n===55?.196:n===7?.26:.356
   const ancho=n===57?.028:n===56?.046:n===7&&v?.063:n===38?.183:.128
   for(let j=0;j<(finas?13:8);j++){
    const y=h*(j/(finas?13:8))-.03,t=(y+.935)/(.935+h),offset=1+(apertura-1)*t
    g.hojaSimple([x*offset+.027*4*t*(1-t),y,z*offset+.022*4*t*(1-t)],a+j*2.42,largo,v&&[56,57].includes(n)?.046:.197,ancho,colorHoja,.067,borde,.19)
   }
  }else{
   for(let j=0;j<2;j++){
    const t=.72+j*.146
    g.hojaSimple([x*(1+(apertura-1)*t)+.019,-.935+t*(h+.935),z*(1+(apertura-1)*t)+.016],a+j*1.4,.517,.89,n===6&&v?.168:.312,colorHoja,.174,borde,.412)
   }
  }
 }
}

export function vaina(g){
 const {n,v,d}=g
 const color={31:[0xcad542,0xcc2226],32:[0xffb812,0xfa8716],34:[0x562451,0xf5eccc],
  37:[0x578537,0x782b37],39:[0xffbf26,0xffe89c],42:[0x407b2b,0x85a631],45:[0x397438,0xf9bc21]}
 const c=color[n]?.[+v]??({49:[0x559138,0x713267],50:[0x7bb92f,0x90b951],51:[0x95ab45,0x668638],52:[0xbab43e,0x93774a],53:[0x91a15c,0xb1925c],54:[0x80ae39,0x516830]})[n][+v]
 const aj=n===31||n===32,vaina=n>=49
 g.radio=.055;g.angulo=1.28;g.brillo=aj||n===34?.376:.617
 const radio=vaina?({49:.133,50:.187,51:.241,52:.33,53:.277,54:.225})[n]:aj?.256:n===34?.62:n===39?.374:n===37?.233:.357
 const h=({49:1.218,50:1.06,51:v?.787:1.093,52:.618,53:.56,54:.819})[n]||1.147
 g.ovo(d?58:24,d?56:27,(x,y,z,a,r)=>{
  let w=radio,tono=c,X=0
  if(aj||n===37){
   w*=.86+.65*y;X=.213*y*y
   if(n===37){w*=1+.135*cos(a*7);tono=luz(c,1+.2*cos(a*7))}
  }else if(n===34){w*=.876-y*.38;X=.146*y*y}
  else if(vaina){
   X=.245*y*y
   w*=.925+(n===50&&v?.058:.165)*cos((n===52||n===53?2:n===54?3:n===51?4:6)*pi*y)
   tono=mezcla(c,0xdfec7b,abs(x)**6*.64)
  }else{
   w*=1+.27*y*y-(n===45?.28*y:.061*y)
   tono=luz(c,.941+.137*sin(a*9+y)+.078*oleaje(x,y,z))
  }
  return [x*w+X,y*h,z*w*(n===50&&v?.41:vaina?.73:1),tono,n===42?-.817:.392]
 })
 if(n===39){
  for(let j=0;j<13;j++)for(let i=0;i<14;i++){
   const a=tau*i/14,y=(j-6)*.141,r=.359*(1-.38*y*y)
   g.baya([r*sin(a),y,r*cos(a)],[.089,.078,.085],luz(c,1+.147*sin(i+j*3)),d?8:5,d?6:4)
  }
  for(let j=0;j<5;j++)g.hojaSimple([0,-1.073,0],j*1.93,.56,1+.269*sin(j*4),.313,0x7ca135,-.227)
 }else{
  const x=aj||n===37?.21:vaina?.245:n===34?.146:0
  g.tallo([x,h-.114,0],[x+.097,h+.197,0],n===34?.092:.067,.041,0x56772a)
  if(aj||n===34||n===37){
   for(let j=0;j<6;j++)g.hojaSimple([x,h,0],tau*j/6,n===34?.342:.218,n===34?-.275:-.195,.135,0x598131,.047)
  }
 }
}

export function racimo(g){
 const {n,v,d}=g
 const color={40:[0xe7b843,0xb92c32],41:[0xb62247,0xaccf40],66:[0xd92950,0xfbb340],67:[0x381e40,0x301834],
  68:[0xc42333,0xfce6b1],69:[0x35213f,0x221c31],95:[0x673c73,0xa6c742],98:[0xf89b1a,0xffc827]}[n][+v]
 g.radio=n===66||n===67?.046:.058;g.brillo=.421
 const panoja=n===40||n===41,mora=n===66||n===67
 const h=panoja?1.156:.89
 g.tallo([0,panoja?-.534:-h+.183,0],[.151,h+.25,0],.032,.057,0x716133,[-.07,.03,0])
 if(mora){
  g.baya([0,-.045,0],[.432,.679,.432],luz(color,.61),16,13)
  for(let j=0;j<7;j++){
   const t=(j-3)*.238,r=.116+.396*Math.sqrt(max(0,1-(t/.76)**2))+.123*t
   const cant=Math.round(4+11*r)
   for(let i=0;i<cant;i++){
    const a=tau*(i+.42*(j%2))/cant
    g.baya([r*sin(a),t,r*cos(a)],[.186,.176,.189],luz(color,1+.082*cos(i*3+j)),d?13:7,d?10:5)
   }
  }
  g.caliz(.849,.62,-.163,.135)
 }else if(panoja){
  g.angulo=n===41?.96:.526
  for(let i=0;i<109;i++){
   const a=2.399*i,t=i/109,r=.056+.266*(1-t)
   g.baya([sin(a)*r,t*1.515-.608,cos(a)*r],[.092,.149,.098],luz(color,1+.197*sin(i)),d?8:5,d?5:4)
  }
 }else{
  const uva=n===95,nis=n===98,cant=uva?21:nis?4:14
  for(let i=0;i<cant;i++){
   const a=i*2.4,t=i/cant,b=uva?.265:nis?.397:.202
   const r=nis?.38:.064+(uva?.484:.271)*Math.sqrt(t),y=-.861+1.525*t
   const X=sin(a)*r,Z=cos(a)*r
   g.tallo([0,y+.218,0],[X,y,Z],.026,.015,0x738337,[0,.043,0],5,2)
   g.baya([X,y,Z],[b,b*(nis?1.18:1.059),b],luz(color,1+.066*cos(a*7)),d?24:11,d?15:7,-.16)
  }
  g.hojaSimple([.119,h+.156,0],1.141,.642,-.051,.254,0x618834,.143,.174)
 }
}
