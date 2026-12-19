import {v,y,offset,azar,curva,sin,cos,PI,tau,tinta} from './malla.js'

// Perfil polar en milímetros convertido a metros. La sutura separa dos
// hemisuperficies con cara interior, sin escalar la semilla para la cámara.
export function grano(m,e,centro,apertura=0,giro=0,key=1,esc=1){
 const [rx,h,rz]=e.mm.map(n=>n*.0005*esc),i=e.i
 const [c,b,n]=[[0xd5b676,0x806139,12],[0x312821,0x191514,4],[0xdcb066,0xb67435,14],
 [0xd9a964,0x95572b,19],[0x965536,0x4c2119,14],[0x54332b,0x230f10,5],[0x2e2623,0xd5bd93,10]][i]
 const N=[42,20,9][m.lod],K=[48,24,9][m.lod],start=m.pos.length/3
 let x=v(cos(giro),0,-sin(giro)),z=v(sin(giro),0,cos(giro))
 function superficie(u,a,s,interior=false){
  let r=powPerfil(u,i),f=sin(u*PI),d=cos(n*a+u*(i===4?3:1))
  let textura=[.13*d,.063*d,.05*d*sin(92*u),.04*d,.13*d*cos(65*u),.025*d,.035*d][i]
  r*=interior?.89:1+textura
  let xx=cos(a)*r+[.1,.2,.15,.21,.13,.06,.046][i]*sin(u*5)
  return offset(centro,x,rx*xx,y,h*(2*u-1)+apertura*rx*.32,z,rz*r*sin(a)+s*apertura*rx*(1-u)**2)
 }
 for(let s of [-1,1]){
  m.banda(N,2*(K+1),(u,a,j,k)=>{
   let dentro=j>K,t=(dentro?2*K+1-j:j)*PI/K*s
   let col=tinta(c,b,.29+.22*cos(n*t+u)+.22*azar(key,k+':'+j))
   if(i===6)col=tinta(c,b,curva(cos(10*t+.32*u),.76,.95))
   if(i===1&&u>.76)col=tinta(col,0xf4dcaa,curva(u,.75,.81))
   if(i===5&&u<.14)col=tinta(0xb29160,c,u*6)
   m.punto(superficie(u,t,s,dentro),dentro?0xf2daad:col)
  })
 }
 if(apertura){
  // El embrión se apoya sobre la sutura y permanece dentro de la cubierta.
  m.huevo(offset(centro,y,-h*.31),rx*.51*apertura,h*.52*apertura,rz*.63*apertura,0xf0dcaa,13)
 }
 if(i===1)for(let j=0;j<9;j++){
  let a=tau*j/9
  m.tallo([superficie(.83,a,sin(a)>=0?1:-1),offset(centro,y,h*(1.03+.09*azar(key,j)),x,cos(a)*rx,z,sin(a)*rx)],rx*.089,0xead69d,rx*.02,4)
 }
 if(i===3&&!m.lod)for(let j=0;j<310;j++){
  let a=tau*azar(key,j),u=.038+.924*azar(key,j+'u'),p=superficie(u,a,sin(a)>0?1:-1)
  m.tallo([p,offset(p,x,rx*.08*cos(a),y,h*.053,z,rz*.16*sin(a))],rx*.009,0xf5deb1,rx*.002,3)
 }
 m.organo('tegumento',centro,start)
}
function powPerfil(u,i){
 const f=Math.max(.0001,sin(u*PI))
 return [f**.64*(.8+.39*u),f**.34*(.66+.53*u),f**.49*(1.1-.24*u),
 f**.58*(.5+.87*u),f**.68*(.66+.62*u),f**.43*(1.16-.3*u),f**.55*(.54+.81*u)][i]
}
