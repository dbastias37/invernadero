// El espacio 1 conserva las claves originales, sin copiar ni mover el guardado.
export const espacios=Object.freeze([1,2,3,4])
export function clavePartida(n){
 if(!espacios.includes(n))throw new RangeError('Espacio de campaña inválido.')
 return 'invernadero.campana.v1'+(n===1?'':'.'+n)
}
export const claveVisita=n=>n===1?'invernadero.visita':clavePartida(n)+'.visita'
