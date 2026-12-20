import {group,box,cyl,ball,wood,tube,sign,writing,green,copper,ivory,batch} from '../art.js'

// Guardar el delantal sobre un paño corto de la pared, al lado del escritorio.
export function perchero(scene){
 const g=group(scene,9.57,1.52,.13)
 g.name='Perchero del personal'
 box(g,wood(0x9e6640),0,.25,0,1.08,.16,.054,.012)
 for(const x of [-.37,0,.37]){
  cyl(g,copper,x,.25,.071,.014,.096).rotation.x=Math.PI/2
  ball(g,copper,x,.25,.123,.025)
 }
 const t=group(g,-.31,.245,.115)
 tube(t,0xddba73,[[.008,-.14,0],[-.025,-.095,0],[0,0,0],[.07,-.095,0],[.06,-.14,0]],.011)
 box(t,green,.02,-.255,0,.258,.26,.034,.014)
 box(t,green,.02,-.702,0,.405,.702,.041,.015)
 box(t,0x517162,.02,-1.026,.022,.395,.01,.005)
 for(const x of [-.165,.205])box(t,0x406853,x,-.703,.022,.006,.647,.005)
 box(t,0x406853,.02,-.472,.022,.228,.117,.012,.012)
 box(t,copper,.02,-.406,.03,.229,.014,.008)
 box(t,ivory,.05,-.218,.02,.092,.048,.008)
 const sombrero=group(g,.27,.05,.138)
 sombrero.rotation.x=1.21
 cyl(sombrero,0xe9bf71,0,0,0,.245,.017)
 cyl(sombrero,0xe2ae60,0,.065,0,.113,.122,.144,32)
 cyl(sombrero,green,0,.028,0,.142,.036,.15,32)
 batch(g)
 sign(g,0,.25,.028,.57,.115,0,writing('Vestuario','#fff6d1','italic Georgia'))
 return g
}
