import {group,cyl,ring,green,copper,ivory,iron,batch} from '../art.js'
import {house} from '../level.js'
import {sombra} from './presupuesto.js'

// Sólo cuelga la tira de tracción del estor instalado. La cuerda se
// suspende de la viga, libre de paredes y a la altura de la mano.
export const zCuerda=8.95
export function mando(raiz,i){
 const g=group(raiz,house.x+(i+.5)*house.largoModuloX,0,zCuerda)
 g.name='Tirador del estor · '+(i+1)
 const polea=group(g,0,2.856,0)
 cyl(polea,iron,0,0,0,.047,.041).rotation.x=Math.PI/2
 ring(polea,copper,0,0,0,.04,.012).rotation.x=0
 batch(polea)
 const cuerda=cyl(g,ivory,0,0,0,.005,1)
 const tirador=group(g)
 ring(tirador,copper,0,.054,0,.024,.008).rotation.x=0
 cyl(tirador,green,0,-.013,0,.022,.131,.031)
 for(const y of [.031,-.069])cyl(tirador,copper,0,y,0,.033,.016)
 batch(tirador)
 return {g,tirador,actualizar(s){
  tirador.position.y=1.94-.429*s/sombra.maxima
  const bajo=tirador.position.y+.072
  cuerda.position.y=(bajo+2.856)/2
  cuerda.scale.y=2.856-bajo
  tirador.updateWorldMatrix(true,true)
 }}
}
