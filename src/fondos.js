// Sección de una sola pieza, desde el eje inferior hasta el eje interior.
// Exterior[0] apoya en y=0. Interior termina en la cota útil del fondo.
// El anillo de apoyo evita que el disco inferior coincida con el mesón.
export function fondoCerrado(exterior,interior,drenaje=true){
 const radio=exterior[0][0],[cavidad,espesor]=interior.at(-1)
 return [
  [0,.20*espesor],[.75*radio,.20*espesor],[.81*radio,0],[.94*radio,0],
  ...exterior,...interior,[.92*cavidad,espesor],
  // El rebaje central es ciego, incluso al examinar la pieza desde abajo.
  ...(drenaje?[[.18*cavidad,espesor],[.14*cavidad,.78*espesor],[.12*cavidad,.76*espesor]]:[]),
  [0,drenaje?.76*espesor:espesor]
 ]
}
