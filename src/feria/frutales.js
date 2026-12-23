import {sin,cos,pi,tau,tope,mezcla,luz,oleaje,max,abs,exp,sqrt} from './talla.js'

// Clave de catálogo → color de cada variedad, semiejes, estrechamiento, lóbulos.
// Los ids 181, 187 y 193 corresponden a las tres cactáceas comestibles.
const perfiles={
 30:[0xf44322,0xf44322,1,.89,-.035,7],33:[0xdf3320,0xffb025,.85,.99,-.15,4],
 35:[0xaec843,0x814778,.93,.85,-.1,6],36:[0xfea62a,0xffce62,.85,.88],
 43:[0xdba854,0xe8c547,.95,1.03,0,12],44:[0x46833a,0x316937,1,.94],46:[0xf48b24,0x668151,1,.77,0,10],
 47:[0xefbc72,0xe6a762,.7,1.28,.33],48:[0x96b441,0xb0c453,.73,1.29,.23],
 61:[0xe22d31,0xd92630,.84,1,-.35],62:[0xffd3b1,0xe4373d,.85,.96,-.37],
 70:[0x9db852,0xaf4751,.85,1,0,9],71:[0x495c9b,0x2f426f,1,.88],72:[0xc12c35,0xed7c87,.95,.95],
 73:[0xffd329,0xf3bd1c,.866,1.07],74:[0x96c234,0xe5ca34,.91,.97],
 75:[0xff8314,0xfd7014,1,.99],76:[0xff941f,0xf96915,1,.79,0,11],77:[0xffcc41,0xf5a84d,1,.91],78:[0xffac21,0xf7a118,.75,1.09],
 79:[0xce2430,0x8fc232,.96,1.01,-.132,5],80:[0xb7c83e,0xe5b743,.807,1.16,.41],
 81:[0xf1c337,0xeab02a,.94,.995,.14,6],82:[0xff9c54,0xd43723,1,1],
 83:[0xff9c36,0xfb8b34,.94,1],84:[0x9b0d27,0xd22626,.98,.93],85:[0xd02236,0x791729,.96,.91],
 86:[0x74447e,0xf4c833,.89,1],87:[0x90a44c,0xce944f,.665,1.02,.17],
 88:[0xb27843,0x996031,.92,1.03,0,8],89:[0xa45c29,0x904522,.9,1,.19],90:[0x923b19,0x6f3624,1,.89,.28],
 91:[0xf77913,0xe97316,1,.807,0,4],92:[0x7a386e,0x9bb43c,.82,1.06,.44,11],
 93:[0xca2c36,0xe7523e,.97,.965,0,6],94:[0x393040,0x798828,.695,.984],
 96:[0x36512a,0x292824,.76,1.14,.312],97:[0x99b953,0x79a145,.96,.97,-.26],
 99:[0xf5ab2d,0xffc42b,.801,1.05,-.163],100:[0xa57440,0xb38946,.826,1.037],
 181:[0x9fa337,0xe4ab32,.95,.98],187:[0xe9ad35,0xb73247,.77,1.08,-.17],193:[0xe82b62,0xd31e45,.83,1.043]
}
const calices=[30,33,35,36,61,62,70,73,74,75,76,77,78,91]
export function fruto(g){
 const {v,d,n,s}=g
 let [c,otro,w,h,k=0,lob=0]=perfiles[n]
 if(v)c=otro
 const fresa=n===61||n===62,citrico=n>=73&&n<=78,pera=[80,92,96].includes(n)
 const hueso=[82,83,86,87,88].includes(n),cereza=n===84||n===85
 const hoyo=n===79?.28:n===30?.134:cereza?.23:hueso?.13:[46,75,76,81,91].includes(n)?.099:0
 if(v&&[61,78,80,81].includes(n)){k*=.62;h*=.907}
 if(n===44&&!v){g.angulo=1.386;w=.84;h=1.21}
 if(n===73)g.angulo=.82
 if(n===99)g.angulo=.48
 if(n===100||n===87)g.angulo=1.38
 if(n===47||n===48)g.angulo=.29
 g.radio=n===30?.046:fresa||cereza?.047:n===71||n===72||n===94?.038:n===46?.065:.059
 g.brillo=cereza||[30,33,79,91,94].includes(n)?.35:hueso||[96,100,97,43].includes(n)?.815:.546
 const sitios=[]
 if(fresa)for(let j=0;j<9;j++){
  const lat=-1.21+j*.289,count=Math.round(15*cos(lat)*(1-k*sin(lat)))
  for(let i=0;i<count;i++){
   const a=tau*(i+.48*(j%2))/count
   sitios.push([sin(a)*cos(lat),sin(lat),cos(a)*cos(lat),a])
  }
 }
 function perfil(x,y,z,a,r,grano=false){
  let radio=w*(1-k*y)
  let altura=y*h-hoyo*max(0,y)**12+(n===79?.21:n===46?.1:.037)*max(0,-y)**12
  let tono=c,detalle=-.34
  if(lob){
   const t=.5+.5*cos(lob*a+.26*y)
   radio*=1+(n===46?.105:n===33?.079:n===81?.055:.026)*(1-2*t**3)
   altura+=.03*t*r*y
   tono=luz(tono,1-(n===46?.245:.091)*t**3)
  }
  if(pera||n===47)radio*=1-.161*exp(-((y-.49)**2)/.114)
  if(n===48)radio*=1-.44*exp(-((y-.21)**2)/.091)
  if(n===99)radio*=1-.19*max(0,x)**2
  if(n===79){
   const trazo=sin(a*24+sin(y*5+a)*.83)*.4+.6*sin(54*a+3*y)
   const rubor=tope(.32-.43*x-.16*z+.16*trazo+.45*y**4)
   tono=mezcla(c,v?0xe2e65b:0xffb732,rubor**2*.935)
   tono=mezcla(tono,v?0x728d21:0x8a0e26,tope(.42*z+.29*y-.14*trazo))
   detalle=-.71
  }
  if(n===80||n===81) {
   tono=mezcla(tono,0xffbb2b,tope(.35-.62*y+.22*z))
   tono=mezcla(tono,0xe5733a,tope(x*.8+.48*z+.32*y-.41)*.75);detalle=.98
  }
  if(n===99||n===82||n===83||n===77&&v||n===84&&v){
   tono=mezcla(c,n===84?0xffdc54:0xe52926,tope(.25+y*.5+x*.54+z*.24+.11*oleaje(x,y,z))**1.18)
   if(n===99&&!v)tono=mezcla(tono,0x91a135,tope(-y-.37))
  }
  if(hueso){
   const costura=exp(-x*x*260)*max(0,z)
   radio-=.05*costura;tono=mezcla(tono,0x874630,costura*.34)
   if(n===88){radio+=.042*oleaje(3*x,3*y,3*z);detalle=.86}
  }
  if(citrico){
   if(n===73||n===74)altura+=y**15*.142
   tono=mezcla(tono,n===74&&!v?0x63852c:0xf49216,.26*(1-y));detalle=.81
  }
  if(n===44){
   const raya=sin(11*a+sin(15*y+2*a)*.19+.16*sin(28*y))
   tono=mezcla(c,0xabc14e,tope(.35+.88*raya)*r*(v?.36:.96))
  }
  if(n===43&&!v){
   const red=abs(sin(a*14+sin(y*19)+z)*sin(y*18+sin(17*a)))
   tono=mezcla(c,0xffdd94,tope(1-3*red));detalle=.91
  }
  if(n===96||n===100||n===187||n===181)detalle=1.14
  if(n===96){
   radio+=.059*oleaje(x*5,y*5,z*5)
   tono=mezcla(tono,0x15151c,tope(.288-.44*y+oleaje(x*2,y*2,z*2)*.57))
  }
  if(n===97){
   const t=4*(y+1),u=(a*11/tau+(Math.floor(t)%2)*.5)%1-.5
   const escama=tope(1-(u*u*3.7+(t%1-.43+u*u)**2*2.66))
   radio+=escama*.084;tono=luz(tono,.718+.366*escama)
  }
  if(fresa){
   tono=mezcla(tono,n===62&&!v?0xee7a7f:0xffb238,tope((y-.41)*1.24+.047))
   detalle=-.11
   if(!grano&&d)for(const [X,Y,Z] of sitios){
    const q=(X-x)**2+(Y-y)**2+(Z-z)**2
    if(q>.045)continue
    const f=exp(-q*147)
    radio-=.057*f;tono=mezcla(tono,0x992519,.8*f)
   }
  }
  const delta=.019*oleaje(x+s,y,z)
  radio+=delta
  const offset=n===99?.171*(1-y*y):pera?.086*y*y:0
  return [x*radio+offset,altura+delta*.55,z*radio,tono,detalle]
 }
 const m=d?92:fresa||n===46?44:32
 g.ovo(m,d?60:22,perfil)
 if(fresa)for(const [x,y,z,a] of sitios){
  const [X,Y,Z]=perfil(x,y,z,a,sqrt(1-y*y),true)
  const r=d?.023:.029
  g.baya([X*.986,Y,Z*.986],[r,r*1.72,r],n===62&&!v?0xb03227:0xffdd79,d?7:4,d?5:3,.1)
 }
 const [X,H]=perfil(0,1,0,0,0)
 const tronco=mezcla(0x5c3519,0x839039,calices.includes(n)?.72:.03)
 if(n===193){
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
   const a=(i+.5*(j%2))*tau/7,lat=-1.02+j*.49
   const [x,y,z]=perfil(sin(a)*cos(lat),sin(lat),cos(a)*cos(lat),a,cos(lat))
   g.hojaSimple([x*.95,y-.031,z*.95],a,.27-.093*sin(lat),.33+.14*j/5,.163,j<2?0xdf3e59:0x8eb43a,.047)
  }
 }else if([71,72,93,181,187].includes(n)){
  const tam=n===93?.212:.169
  g.trama(24,5,(u,t)=>{
   const a=tau*u,r=tam*(1+.19*cos(6*a)*t+.28*t)
   return [sin(a)*r,H-.044+t*(n===93?.245:.127)*(1+.5*cos(6*a)),cos(a)*r,mezcla(0x422628,c,t*.76),.45]
  },true)
  g.baya([0,H+.008,0],[tam,.04,tam],0x452a20)
 }else if(n===100||n===90){
  g.baya([0,H-.02,0],[.214,.088,.201],0x764427,11,6,.92)
 }else{
  const alto=cereza?.87:n===46?.368:n===96?.118:calices.includes(n)?.22:.396
  const fin=[X+.113,H+alto,-.044]
  const r=n===46?.168:cereza?.027:n===30?.066:.051
  g.tallo([X,H-.077,0],fin,r,r*.714,tronco,[-.038,.024,.034])
  if(calices.includes(n)){
   g.caliz(H+.011,citrico?.251:fresa?.764:n===91?.64:.627,citrico?-.165:fresa?-.18:n===30?-.021:-.13,n===91?.24:fresa?.164:.097,0x528135,n===91?4:7)
  }else if([79,80,81,82,83,86,92,99].includes(n)){
   g.hojaSimple([X+.054,H+alto*.724,0],1.39,n===79?.853:.641,.216,.227,0x52852c,.137,.039,.329)
  }
  if(n===35||n===36)for(let j=0;j<6;j++){
   const a=j*tau/6
   g.hojaSimple([0,H,0],a,.984,-1.169,.339,n===35?0x8f983e:0xd6b15e,.46)
  }
 }
}
