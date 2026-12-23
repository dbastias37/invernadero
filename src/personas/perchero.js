import {group,box,cyl,ball,wood,tube,sign,green,copper,ivory,batch} from '../art.js'
import {lineaRotulo} from '../rotulos.js'
import {group as grupo,mesh,shell,ball as esfera,lock,cord,pack,sin,cos,TAU,smooth} from '../qx/forma.js'
import {sombrero} from './sombreros.js'
import {tejer} from './telas.js'

const roble='#b57545',oro='#e6b266',crudo='#ffe8b9',pino='#245749',sombra='#173f39'

function colgador(g){
 cord(g,oro,[[.035,.006,0],[.023,.034,0],[-.016,.04,0],[-.036,.009,0],[-.026,-.018,0],[0,-.045,0],[0,-.088,0]],.006,10,4)
 lock(g,roble,[[-.191,-.161,0,.006],[-.167,-.147,0,.018,.019],[-.061,-.103,0,.017,.018],
  [0,-.084,0,.021,.022],[.061,-.103,0,.017,.018],[.167,-.147,0,.018,.019],[.191,-.161,0,.006]],[0,0,1],12,4)
 cord(g,roble,[[-.184,-.157,0],[0,-.161,0],[.184,-.157,0]],.008)
}

function delantalColgado(g){
 colgador(g)
 const piel='#844831'
 for(const s of [-1,1]){
  lock(g,piel,[[s*.112,-.252,.035,.017,.008],[s*.134,-.157,.021,.017,.009],[s*.136,-.112,0,.017,.009],
   [s*.135,-.137,-.023,.017,.008],[s*.117,-.261,-.019,.016,.007]],[0,0,1],12,3)
 }
 // Las costuras y el bolsillo se apoyan en los mismos pliegues del lino.
 function patron(u,t,h=0){
  const a=2*u-1,b=smooth((t-.23)/.12)
  const x=a*(.136+.073*b+.022*t)+.008*sin(t*4)
  const y=-.228-.772*t+.014*a*a*t+.008*t*sin(a*7)
  const z=.034+.011*t+.016*sin(11*a+1.7*t)*(.33+t*.67)+.007*cos(6*a-2*t)-.016*a*a+h
  return [x,y,z]
 }
 const paño=(tinta,trama,f)=>tejer(mesh(g,shell(44,34,(u,v)=>f(u,1-v),false),tinta),trama)
 paño(pino,'lona',patron)
 const ribete=(f,r=.0018,color=oro)=>cord(g,color,Array.from({length:31},(_,i)=>f(i/30)),r,6,1)
 for(const u of [.024,.976])ribete(t=>patron(u,t,.002))
 for(const t of [.01,.977,.989])ribete(u=>patron(u,t,.002))
 for(const u of [.095,.905])esfera(g,oro,...patron(u,.026,.005),.011,.011,.004)
 for(const s of [-1,1]){
  lock(g,pino,[[.186*s,-.49,.018,.02],[.235*s,-.53,.003,.018],[.231*s,-.638,.006,.017],[.213*s,-.781,.032,.015,.006]])
 }
 paño(sombra,'lona',(u,t)=>patron(u,.322+.047*t,.007))
 const bolsillo=(u,t)=>patron(.145+.71*u,.423+.194*t+.017*(1-Math.abs(2*u-1))*t,.012+.011*sin(Math.PI*u)*(1-t))
 paño(sombra,'lona',bolsillo)
 for(const u of [.018,.66,.982])ribete(t=>bolsillo(u,t))
 ribete(u=>bolsillo(u,.981))
 ribete(u=>bolsillo(u,.007),.005,oro)
 for(const [u,c] of [[.26,'#ed795a'],[.317,'#edc28b']]){
  const a=patron(u,.435,.012),b=patron(u+.021,.371,.012)
  cord(g,c,[a,b],.008);esfera(g,oro,...b,.008)
 }
 for(let i=0;i<5;i++){
  const d=i%2?1:-1
  esfera(g,i%2?oro:crudo,...patron(.45+.032*i+.045*d,.242-.034*i,.008),.012,.027,.006).rotation.z=-d*.89
 }
 cord(g,oro,[patron(.38,.277,.006),patron(.51,.176,.007),patron(.585,.103,.008)],.003)
}
function camisaColgada(g){
 colgador(g)
 const tono='#bd6446',bajo='#894535'
 const cuerpo=(u,t)=>{
  const a=TAU*u,r=.187-.017*sin(t*4)+.012*cos(a*8+2*t)*t
  const x=sin(a)*r*(1-.59*smooth((.17-t)/.17))
  return [x,-.094-.654*t-.047*(1-t)**5*Math.abs(sin(a))-.026*cos(2*a)*t*t,
   .049*cos(a)+.013*sin(7*a+2*t)*t]
 }
 tejer(mesh(g,shell(64,36,(u,t)=>cuerpo(u,1-t)),tono),'cuadros')
 for(const s of [-1,1]){
  const manga=[[.13,-.135,0,.026],[.174,-.177,0,.07,.061],[.2,-.245,.005,.067,.057],
   [.222,-.342,.021,.058,.045],[.21,-.456,.039,.054,.044]]
  tejer(lock(g,tono,manga.map(([x,...r])=>[s*x,...r]),[0,0,1],18,4),'cuadros')
  lock(g,bajo,[[s*.214,-.41,.035,.058,.05],[s*.211,-.444,.04,.061,.051],[s*.206,-.474,.042,.056,.047],[s*.205,-.475,.042,.001]])
  lock(g,'#e99167',[[s*.097,-.13,0,.013],[s*.071,-.096,.049,.043,.02],[s*.061,-.147,.067,.035,.01],[s*.041,-.2,.064,.001]])
 }
 lock(g,bajo,Array.from({length:18},(_,i)=>[0,-.148-.627*i/17,.052+.013*sin(i*2/17),.014,.004]))
 for(let i=0;i<7;i++)esfera(g,crudo,0,-.2-.084*i,.063+.013*sin(i*.24),.009,.009,.004,10)
 for(const s of [-1,1]){
  const puntos=Array.from({length:21},(_,i)=>cuerpo(i/40+(s===1?0:.5),.98))
  cord(g,crudo,puntos,.0024,6,1)
 }
}

export function perchero(scene){
 const g=group(scene,9.57,1.52,.13)
 g.name='Perchero del personal'
 const base=group(g)
 box(base,wood(0x845236),0,.289,0,1.15,.246,.067,.024)
 box(base,wood(0xbb8755),0,.29,.032,1.11,.21,.028,.012)
 box(base,copper,0,.342,.051,.74,.138,.02,.01)
 box(base,green,0,.342,.063,.72,.12,.015,.007)
 for(const s of [-1,1]){
  ball(base,ivory,s*.328,.342,.073,.007)
  ball(base,copper,s*.508,.339,.046,.012,.012,.007)
 }
 for(const x of [-.309,.095,.425]){
  const z=x<0?.196:x>.4?.136:.103
  cyl(base,copper,x,.228,.055,.031,.027,.031,24).rotation.x=Math.PI/2
  tube(base,copper,[[x,.228,.058],[x,.225,z],[x,.254,z+.031]],.011,10)
  ball(base,green,x,.254,z+.031,.019)
 }
 batch(base)
 sign(g,0,.342,.072,.61,.115,0,(ctx,w,h)=>lineaRotulo(ctx,'Vestuario',w/2,h/2,w*.94,h*.69,'#fff3cd'))
 const ropa=grupo(g,'Ropa colgada')
 const camisa=grupo(ropa,'Camisa a cuadros',.095,.203,.092)
 camisa.rotation.z=-.027;camisaColgada(camisa)
 const delantal=grupo(ropa,'Delantal de florista',-.309,.203,.187)
 delantal.rotation.z=.023;delantalColgado(delantal)
 const sol=sombrero(ropa,'paja',pino)
 sol.position.set(.405,.04,.188);sol.rotation.set(1.39,.21,-.12);sol.scale.setScalar(.604)
 pack(ropa)
 ropa.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 return g
}
