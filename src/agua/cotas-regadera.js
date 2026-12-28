// Coordenadas en metros en el espacio del depósito. +Y local de la roseta
// es la normal del plato. Su origen está en la cara exterior perforada.
export const agarre=[-.016,.331,0]
export const baseTubo=[.11,.058,0], salidaRegadera=[.263,.196,0]
const dx=salidaRegadera[0]-baseTubo[0],dy=salidaRegadera[1]-baseTubo[1]
export const largoTubo=Math.hypot(dx,dy), anguloRoseta=Math.atan2(-dx,dy)
export const ejeTubo=[dx/largoTubo,dy/largoTubo,0]
export const roseta=Array.from({length:39},(_,i)=>{
 const r=.0057*Math.sqrt(i),a=2.4*i
 return [r*Math.cos(a),r*Math.sin(a)]
})
export const interiorRegadera=[[.014,.101],[.198,.101],[.207,.097],[.214,.066],[.222,.066]]
