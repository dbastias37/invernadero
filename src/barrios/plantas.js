// Medidas interiores en metros. Las tres licencias conservan el acceso de
// servicio, el fondo modular y los nombres de soporte de sus macetas.
const giro=Math.PI/2
export const locales={
 hoja:{nombre:'Local principal',frente:9.6,mostrador:2.78,fijos:[],muebles:{}},
 placita:{
  nombre:'La Placita',frente:9.6,mostrador:4.22,
  // La frutería ocupa una alcoba en el lado interior de la mampara.
  fijos:[[7.74,5.38,.96,2.46]],
  muebles:{
   'mostrador':[4.30,2.43,giro],
   'vitrina-1':[1.57,.51,-giro],'vitrina-2':[.71,7.17,0],
   'repisa-frontal-0':[7.85,1.15,-giro],'repisa-frontal-1':[7.85,2.81,-giro],
   'repisa-frontal-2':[2.04,9.05,Math.PI],'repisa-frontal-3':[3.70,9.05,Math.PI],
   'isla-1':[3.67,6.62,0]
  }
 },
 pasaje:{
  nombre:'Pasaje Claro',frente:6.4,mostrador:2.78,
  // Los dos cuerpos de acceso a los edificios vecinos recortan el local.
  // El primer tramo tiene 6,40 m entre medianeras y se abre en dos alas.
  fijos:[[1.34,.80,3.74,1.60],[1.34,8.80,3.74,1.60]],
  muebles:{
   'mostrador':[6.74,4.93,0],
   'vitrina-1':[.78,2.68,0],'vitrina-2':[.78,6.92,0],
   'repisa-frontal-0':[4.23,.52,0],'repisa-frontal-1':[5.89,.52,0],
   'repisa-frontal-2':[7.83,1.30,-giro],'repisa-frontal-3':[4.15,9.06,Math.PI],
   'isla-1':[3.97,2.87,giro]
  }
 }
}
export const servicios={
 recepcion:[5.75,8.77,1.2,.78],
 utiles:[7.31,9.31,1.83,.29],
 contenedor:[19.76,5.75,.64,.68],
 compostera:[19.76,6.60,.64,.68]
}
export function nombreSede(id){
 if(id.endsWith('.pasaje'))return 'pasaje'
 if(id.endsWith('.placita'))return 'placita'
 return 'hoja'
}
export function ubicar(plano,sede){
 const {muebles}=locales[sede]
 return plano.map(fila=>{
  if(!Object.hasOwn(muebles,fila[0]))return fila
  const destino=muebles[fila[0]]
  const [x,z,a]=destino
  return [fila[0],null,0,x,0,z,a]
 })
}
