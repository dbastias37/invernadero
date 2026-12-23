import {group,mesh,form,ball,shell,cord,lock,TAU,cos,sin,mix} from '../qx/forma.js'
import {tejer} from './telas.js'

// La misma horma en la pared y en la cabeza. El ala tiene cara inferior,
// canto redondeado y surcos concéntricos siguiendo el trenzado.
export function sombrero(g,tipo,tela){
 const o=group(g,'Sombrero · '+tipo,0,0,-.012)
 if(tipo==='boina'){
  o.rotation.z=-.112
  tejer(form(o,tela,[[.071,.205,.203],[.102,.236,.221],[.143,.269,.239,0,-.018],[.201,.265,.236,-.02,-.028],
   [.25,.224,.193,-.027,-.035],[.279,.128,.123,-.035,-.027],[.291,.001,.001,-.034,-.023]],56,3),'punto')
  form(o,'#523e36',[[.061,.221,.21],[.069,.235,.22],[.096,.24,.224],[.101,.235,.218]],48,2)
  ball(o,tela,-.023,.295,-.034,.014,.02,.014)
  return o
 }
 const recto=tipo==='canotier',lona=tipo==='pescador',ala=lona?.318:recto?.344:.393
 const palma=lona?tela:recto?'#deb77c':'#edc37e',cinta=lona?'#f3d6a3':recto?'#76413c':tela
 const trama=lona?'lona':'paja'
 const perfil=recto?[[.085,.232,.218],[.103,.242,.227],[.25,.233,.218],[.274,.219,.211],[.279,.18,.171],[.278,.002,.002]]:
 [[.076,.221,.213],[.105,.246,.231],[.161,.235,.222],[.214,.216,.198],[.264,.188,.172],[.286,.126,.123],[.29,.002,.002]]
 tejer(form(o,palma,perfil,60,3,1,(x,y,z,a,t)=>[x,y-(recto||lona?0:.024*t**5),z]),trama)
 function borde(a,t,e=0){
  const r=mix(.219,ala,t)
  const y=.104+(recto?0:lona?-.083*t:.036*cos(2*a+.4)*t*t-.02*t)+.01*cos(a)
  return [sin(a)*r,y+e,cos(a)*(r-.012)]
 }
 const uv=(x,y,z)=>[x,z]
 tejer(mesh(o,shell(76,12,(u,t)=>borde(u*TAU,t)),palma),trama,uv)
 tejer(mesh(o,shell(76,8,(u,t)=>borde(u*TAU,1-t,-.009)),palma),trama,uv)
 const vuelta=(t,e,r,c)=>cord(o,c,Array.from({length:65},(_,i)=>borde(i*TAU/64,t,e)),r,6,1)
 vuelta(1,-.004,.006,lona?cinta:'#ad733c')
 for(let i=0;i<6;i++)vuelta(.25+.13*i,.0006,.0016,lona?'#edddb4':'#d69d53')
 tejer(form(o,cinta,[[.105,.247,.234],[.115,.248,.235],[.157,recto?.245:.239,recto?.23:.226],[.165,recto?.243:.236,.223]],58,2),lona?'lona':'mezclilla')
 if(!lona){
  const flor=group(o,'Prendedor',.196,.151,.142)
  flor.rotation.y=.94
  for(let i=0;i<7;i++){
   const a=i*TAU/7
   ball(flor,'#fff1c9',.025*sin(a),.025*cos(a),.006,.013,.024,.008,12).rotation.z=-a
  }
  ball(flor,'#d98a28',0,0,.014,.018,.018,.012,12)
  lock(flor,'#52794c',[[0,0,0,.004],[.032,.041,.003,.016,.007],[.056,.071,0,.0002]])
 }else for(const d of [-1,1])for(let i=0;i<2;i++)
  ball(o,'#825533',.223*d,.191,.023-i*.049,.005,.008,.008)
 return o
}
