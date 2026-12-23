import {mezcla,luz,oleaje,tope,sin,cos,abs,exp,pi,tau,max} from './talla.js'

// Ojos excavados en la malla. La cicatriz sigue la tangente del tubérculo.
export function tuberculo(g){
 const {n,v,s,d}=g
 const [color,otro,alto,fondo]=({
  19:[0xdca052,0xbf7c40,.657,.714],20:[0xe6896a,0xf3bd51,.455,.47],
  21:[0xf7c56a,0xca3654,.661,.655],22:[0xf3d29b,0x872b50,.43,.44],
  23:[0xe1b078,0xca7963,.57,.61],24:[0xba5739,0x842848,.51,.56],
  25:[0xc2844e,0xab523a,.47,.52],27:[0xd6a66a,0xecad8d,.38,.43],
  28:[0xbc652c,0xe97917,.37,.37],29:[0x9b6840,0x855638,.75,.74]
 })[n]
 const base=v?otro:color
 g.radio=.066;g.brillo=.88
 const U=d?104:42,V=d?64:26
 const ojos=Array.from({length:n===19?22:14},(_,j)=>{
  const t=(Math.round((.18+.65*((j*.381966+.12+s*.06)%1))*V)/V-.5)*pi
  const a=tau*Math.round(U*((j*.2773+.041*s-.065)%1))/U
  return [sin(a)*cos(t),sin(t),cos(a)*cos(t),.93+.24*sin(j*8)]
 })
 g.ovo(U,V,(x,y,z,a,r)=>{
  let escala=1+.058*oleaje(x+s,y,z)+.047*cos(4*x+.3+s)*cos(y*3+.2)+.043*x*y
  let c=luz(base,.99+.14*oleaje(x*1.2,y,z+s)+.052*sin(7*x-3*y+4*z)+.05*y)
  if(n===23||n===27||n===28)escala+=.108*sin(12*x+.4)+.064*cos(8*y+5*z)
  if(n===20||n===22||n===29){
   const pliegue=cos(19*x+1.6*y+.4*cos(6*z))
   escala+=.055*pliegue
   c=mezcla(c,n===22?0x9e3450:0x773c26,tope(-pliegue)*.52)
  }
  if(n===24||n===25||n===22)escala*=.95-.18*x-.18*x*x
  if(n===21)c=mezcla(c,0xe2544c,tope(.5+oleaje(x*2,y*2,z*2))**3)
  for(const [X,Y,Z,t] of ojos){
   const q=((x-X)**2*.97+(y-Y)**2*.78+(z-Z)**2*.75)/(t*t)
   if(q>.064)continue
   escala-=.087*exp(-q*126)-.019*exp(-q*38)
   c=mezcla(c,0x93522b,.68*exp(-q*98))
   c=mezcla(c,0x512615,exp(-q*529))
   c=mezcla(c,0x713413,.78*exp(-((q-.004)**2)*109000)*tope(28*(y-Y)+.21))
   c=mezcla(c,0xf9d78b,.46*exp(-q*72)*tope(18*(Y-y)))
  }
  const X=x*escala+.054*(y*z)+.023*z
  const Y=y*alto*escala*(1+.128*x)+.087*x*x+.052*x-.033*z
  const Z=z*fondo*escala*(1+.094*x)+.068*sin(2.8*x)
  return [X,Y,Z,c,1.12]
 })
 if([23,27,28].includes(n))for(let i=0;i<3;i++){
  const a=i===1?-1:1
  g.tallo([-.5+.51*i,0,0],[-.62+.57*i,.58*a,.31*sin(i*7)],.315,.187,base,[.12,.03,.06],11)
 }
}

export function raiz(g){
 const {n,v,d}=g
 const larga=[13,15,16].includes(n)||n===14&&v
 const ajo=n===26,ceb=n===17
 const paleta={3:[0x90233c,0xe2a431],5:[0xffedc4,0xf8eed1],13:[0xf58121,0x802649],14:[0xea2746,0xf4e9ce],
  15:[0xf4dda9,0xf8e4bd],16:[0xdcc191,0xe4cba6],17:[0xe59339,0x993152],26:[0xf3e2bc,0xbf83a3]}
 const c=paleta[n][+v],ancho=larga?(n===16?.231:n===15?.395:.345):ajo?.88:.82
 g.angulo=larga?1.28:.11
 g.radio=larga?.046:.063
 g.brillo=ceb||n===14?.54:.79
 g.ovo(d?74:34,d?64:32,(x,y,z,a,r)=>{
  const lob=ajo?.096:ceb?.014:.025
  const k=ancho*(larga?.26+.81*(.5+y*.5):1)*(1+lob*cos((ajo?9:13)*a+1.3*y)*r+.024*oleaje(x,y,z))
  let tono=mezcla(c,0xffebbb,ajo||ceb?.22+.14*sin((ajo?9:35)*a+1.33*y):.07)
  if(n===5&&!v)tono=mezcla(tono,0x9a4776,tope(2.6*(y-.06)))
  if(n===14&&!v)tono=mezcla(tono,0xfaf0d2,tope(-3*(y+.41)))
  const estria=sin(38*y+2.2*x+sin(3*z))*cos(3*a)
  if(larga||n===3)tono=mezcla(tono,0x732c1c,.34*tope(3.6*(estria-.66)))
  const h=larga?y*1.21:y*(ajo?.625:.74)+(ceb||ajo?.28*max(0,y)**9:0)
  return [x*k+.073*y*y,h,z*k,tono,larga?.78:.48]
 })
 if(ceb||ajo){
  for(let j=0;j<15;j++){
   const a=j*2.4
   g.tallo([.1*cos(a)+.07,-.56,.09*sin(a)],[.24*cos(a)+.07,-.74-.135*abs(sin(a)),.19*sin(a)],.026,.002,0xb68549,[.06,0,.06],4,3)
  }
  g.tallo([.07,.69,0],[.145,1.097,.03],.148,.063,0xc79854)
 }else{
  const h=larga?1.1:.68
  g.tallo([.071,-h*.91,0],[-.05,-h-.34,.05],.109,.004,mezcla(c,0x773520,.28),[.09,0,.03])
  for(let j=0;j<6;j++){
   const a=j*2.4
   const q=n===3?0x993b3b:0x69852c
   g.tallo([.05,h-.11,.015],[.05+.22*cos(a),h+.42+.1*sin(j*4),.22*sin(a)],.063,.039,q)
   g.hojaSimple([.05+.19*cos(a),h+.34,.19*sin(a)],pi/2-a,.23,.14+.11*cos(a),.11,0x679134,.12,.27)
  }
 }
}
