import ejemplo from '../campana/ejemplo.json' with {type:'json'}

// La práctica usa el mismo equipo y los mismos gestos, en una sesión en memoria.
export function diaDeCompost(){
 const {estado:e}=structuredClone(ejemplo)
 const {campana:a,vivero:v}=e
 a.id='ensayo-compost';a.nombre='Tutorial de compost'
 a.mundo.compras.compostera=1
 Object.assign(a.mundo.visita,{x:18.34,z:6.6,yaw:-Math.PI/2,pitch:-.58,hora:10})
 v.restosOrganicos=1
 v.compost={paso:0}
 return e
}
