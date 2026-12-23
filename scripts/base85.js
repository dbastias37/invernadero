// Cuatro bytes del gzip ocupan cinco caracteres ASCII. El alfabeto evita
// comillas, escapes y etiquetas al insertar el bloque en un script del HTML.
export const alfabeto='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#%()*+,-.:;=?@[]^_{|}~'

export function codificar(bytes){
 const salida=Buffer.alloc(Math.ceil(bytes.length/4)*5)
 for(let i=0,k=0;i<bytes.length;i+=4,k+=5){
  let valor=0
  for(let j=0;j<4;j++)valor=valor*256+(bytes[i+j]||0)
  for(let j=4;j>=0;j--){
   salida[k+j]=alfabeto.charCodeAt(valor%85)
   valor=Math.floor(valor/85)
  }
 }
 return salida.toString('ascii')
}

// Se incluye tal cual en el HTML. Recorta el relleno del último bloque.
export function decodificar(datos,alfabeto,longitud){
 const tabla=new Uint8Array(128)
 for(let i=0;i<85;i++)tabla[alfabeto.charCodeAt(i)]=i
 const salida=new Uint8Array(datos.length/5*4),vista=new DataView(salida.buffer)
 for(let i=0,k=0;i<datos.length;i+=5,k+=4){
  let valor=0
  for(let j=0;j<5;j++)valor=valor*85+tabla[datos.charCodeAt(i+j)]
  vista.setUint32(k,valor)
 }
 return salida.subarray(0,longitud)
}
