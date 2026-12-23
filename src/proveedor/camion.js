// Adaptación de dist/js/servicios.js de Q-Express. +Z es la parte trasera.
// Las piezas fijas se agrupan aparte de las ruedas, puertas y peldaños.
import {group,box as caja,cyl,beam as viga,contact,batch,standard,pi,v} from '../art.js'
import {impresion} from './paquete.js'
export const eje=-7.04,trasera=5,calle=-.13,piso=1.018
export function camion(padre){
 const raiz=group(padre,eje,calle,trasera-7.94),g=group(raiz)
 raiz.name='Q-Express · Camión de reparto'
 const P='#103b46',A='#ffba39',I='#f7f6f0',G='#27383f',K='#16272f',AL='#aebbc0',ST='#687d85',WH='#ffffff'
 const PI=pi,E=pi/2,N=pi,ruedas=[],freno=standard(0xbf3928,{emissive:0xff2a08})
 let destino=g
 const box=(x,y,z,w,h,d,c,material,r)=>caja(destino,c,x,y,z,w,h,d,r)
 const beam=(a,b,w,d,c)=>viga(destino,c,a,b,w,d)
 const sign=(id,x,y,z,w,a,h)=>impresion(destino,id,x,y,z,w,h,a)
 function tube(a,b,r,c,mat,n=12){
  const u=v(...a),t=v(...b),m=u.clone().lerp(t,.5).sub(destino.position)
  const pieza=cyl(destino,c,m.x,m.y,m.z,r,u.distanceTo(t),r,n)
  pieza.quaternion.setFromUnitVectors(v(0,1,0),t.sub(u).normalize())
 }
   box(0,.648,4.174,1.656,.345,7.224,G,'metal');
   // Piso continuo por encima de los neumáticos, incluidos los dos pasos de rueda.
   box(0,.917,4.994,2.357,.202,5.756,ST,'metal');
   box(0,3.337,4.994,2.357,.076,5.756,I,'metal');
   box(0,2.14,2.146,2.30,2.39,.065,I,'metal');
   for(const side of [-1,1]){
     // Puerta de tripulación en el último vano, detrás del eje.
     const fin=side===1?6.82:7.872;
     box(side*1.156,2.09,(2.116+fin)/2,.045,2.55,fin-2.116,I,'satin');
     if(side===1)box(1.156,3.22,7.34,.045,.20,1.055,I,'satin');
     for(let z=2.42;z<fin;z+=.675)box(side*1.115,2.12,z,.053,2.28,.046,AL,'metal');
     for(let level=0;level<3;level++){
       const h=1.188+level*.65;
       box(side*.871,h-.021,4.36,.49,.042,4.31,'#dce0dc','metal');
       box(side*.642,h-.052,4.36,.044,.083,4.33,'#d98935','metal');
       for(let z=2.43;z<6.55;z+=1.35)beam([side*1.10,h-.24,z],[side*.65,h-.05,z],.029,.035,ST);
     }
     for(const z of [2.72,4.88,7.14]){
       box(side*.78,3.281,z,.16,.051,.45,G,'metal');
       box(side*.78,3.248,z,.12,.018,.39,'#fff3ce','light')
     }
   }
   box(0,1.101,1.073,2.21,1.01,2.029,WH,'metal',.13);
   box(0,1.926,1.212,2.156,1.116,1.727,'#344f5e','mirror',.092);
   for(let k of [-1,1]){
     beam([k*.801,1.58,.316],[k*.427,1.653,.316],.018,.018,K);
     beam([k*.859,1.623,.307],[k*.113,1.664,.307],.022,.018,G);
     box(k*.915,1.173,-.013,.262,.054,.037,A,'satin');
   }
   box(0,.77,-.025,.52,.164,.018,I,'metal');sign('simbolo',0,.767,-.038,.129,N,.129);
   box(0,2.475,1.204,2.227,.195,1.816,WH,'metal',.093);
   box(0,1.397,.37,2.139,.248,.716,WH,'metal',.081);
   box(0,.766,.063,2.236,.326,.163,AL,'metal',.053);
   box(0,1.138,.035,1.31,.396,.124,G,'metal',.049);
   for(let j=0;j<5;j++)box(0,.99+j*.064,-.033,1.103,.019,.024,ST,'metal');
   for(let s of [-1,1]){
     box(s*.876,1.114,.054,.377,.227,.129,'#fbf0cf','satin',.044);
     box(s*1.042,1.984,1.834,.128,.896,.449,I,'metal');
     box(s*1.054,1.983,.474,.109,.986,.105,I,'metal');
     box(s*1.13,1.369,1.529,.031,.068,.184,G,'metal');
     tube([s*1.018,1.641,.587],[s*1.309,1.84,.517],.03,G);
     box(s*1.298,1.96,.506,.229,.404,.126,G,'metal',.046);
     box(s*1.298,1.96,.579,.188,.336,.024,'#91b0bf','mirror');
     for(let j of [2.165,7.825])box(s*1.167,2.084,j,.058,2.521,.073,AL,'metal');
     for(let y of [.899,3.317])box(s*1.14,y,4.997,.102,.117,5.753,AL,'metal');
     for(let j of [1.051,6.524]){
       const rueda=group(g,0,.491,j)
       ruedas.push(rueda);destino=rueda
       tube([s*.787,.491,j],[s*1.189,.491,j],.491,'#262c30','mat',24);
       tube([s*1.189,.491,j],[s*1.203,.491,j],.319,'#161c20','mat',24);
       tube([s*1.201,.491,j],[s*1.216,.491,j],.282,AL,'metal',20);
       tube([s*1.215,.491,j],[s*1.251,.491,j],.155,ST,'metal',16);
       for(let i=0;i<8;i++){
        let y=.491+.217*Math.cos(i*PI/4),k=j+.217*Math.sin(i*PI/4);
        tube([s*1.213,y,k],[s*1.226,y,k],.038,G,'metal',7)
       }
     }
     destino=g
     sign('logo',s*1.181,2.253,3.99,3.38,s*E,3.38*91/470);
     box(s*1.181,1.212,4.55,.013,.149,4.49,P,'metal');
     for(let j=0;j<8;j++)box(s*1.199,.891,2.56+j*.678,.021,.066,.254,A);

     caja(raiz,freno,s*.802,.77,7.91,.439,.149,.087,.016)
   }
   box(0,.548,7.802,2.294,.141,.176,AL,'metal');


 // Carriles y rodillos del piso de carga. La primera encomienda queda al borde.
 for(let i=0;i<27;i++)cyl(g,AL,0,piso+.004,7.835-i*.205,.023,1.04,.023,10).rotation.z=E
 const puerta=group(raiz,1.212,piso,7.32),estribo=group(raiz,1.19,0,7.32)
 caja(puerta,I,0,1.054,0,.051,2.107,1.023,.02)
 caja(puerta,P,.028,.194,0,.016,.149,1.023)
 caja(puerta,G,.034,.98,-.33,.055,.183,.046,.012)
 impresion(puerta,'simbolo',.03,1.42,0,.39,.39,E)
 caja(g,G,1.205,1.44,7.852,.071,.285,.102,.016)
 for(const [y,c] of [[1.5,A],[1.38,0x4dcba7]])caja(g,c,1.248,y,7.852,.021,.064,.068,.01)
 for(const [x,y] of [[.12,.68],[.35,.34]]){
  caja(estribo,ST,x,y-.027,0,.25,.054,.75,.009)
  caja(estribo,A,x+.118,y-.019,0,.021,.037,.75)
  for(let j=0;j<6;j++)caja(estribo,AL,x-.092+.034*j,y,0,.012,.007,.69)
 }
 const hojas=[-1,1].map(s=>{
  const hoja=group(raiz,1.138*s,piso,7.94)
  destino=hoja
  const t=-s
  box(t*.566,1.165,0,1.125,2.31,.052,I,'metal',.012)
  cyl(hoja,AL,t*.90,1.16,.051,.023,2.14)
  box(t*.77,.79,.069,.26,.042,.035,G,'metal')
  for(const h of [.20,1.12,2.11])box(t*.12,h,.043,.20,.065,.029,ST,'metal')
  sign('simbolo',t*.52,1.40,.03,.34,0,.34)
  box(t*.56,.11,-.031,1.07,.18,.022,ST,'metal')
  return batch(hoja)
 })
 for(const parte of [g,puerta,estribo,...ruedas])batch(parte)
 contact(raiz,0,.004,4,4.35,11,.91)
 for(const z of [1.051,6.524])for(const s of [-1,1])contact(raiz,s,.006,z,.94,1.32,.87)
 raiz.traverse(o=>{o.castShadow=false})
 function mover(z,abrir,acceso,frenar){
  raiz.position.z=trasera-7.94+z
  for(const r of ruedas)r.rotation.x=z/.491
  hojas[0].rotation.y=-1.58*abrir
  hojas[1].rotation.y=1.58*abrir
  puerta.position.z=7.32-1.09*acceso
  estribo.scale.x=.01+.99*acceso
  estribo.visible=acceso>.01
  freno.emissiveIntensity=frenar?1.8:.07
 }
 return {raiz,mover}
}
