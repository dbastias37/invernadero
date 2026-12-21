// La cámara no interviene en la proyección del sol. La portada conserva
// el mapa hasta que cambia la fachada o se mueve la puerta. Dentro del
// notebook el reloj avanza, pero el sol apenas se mueve entre fotogramas.
export function controlSombras(mapa){
 mapa.autoUpdate=false
 let vista,ultima=-Infinity,horaAnterior,puertaAnterior
 return (ahora,modo,hora,puerta,movimiento)=>{
  const cambio=modo!==vista||Math.abs(hora-horaAnterior)>.04
  const apertura=puerta!==puertaAnterior
  const intervalo=modo==='portada'?Infinity:modo==='notebook'?500:movimiento?65:120
  if(mapa.needsUpdate||cambio||apertura||ahora-ultima>=intervalo){
   mapa.needsUpdate=true
   ultima=ahora;vista=modo;horaAnterior=hora;puertaAnterior=puerta
  }
 }
}
