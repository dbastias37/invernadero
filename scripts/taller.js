import {crc32,deflateRawSync} from 'node:zlib'

// ZIP clásico de una sola entrada. No se recorre dist/ porque allí pueden
// coexistir partidas de muestra, capturas y la compilación de diagnóstico.
export function paqueteTaller(html){
  if(!html.includes('<!doctype html>')||!html.includes('id="bancoHTML"')||html.includes('window.lab='))
    throw new Error('Falta el juego de producción o se ha elegido una prueba.')
  const nombre=Buffer.from('index.html')
  const datos=deflateRawSync(html,{level:9})
  const local=Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50,0)
  local.writeUInt16LE(20,4) // ZIP 2.0
  local.writeUInt16LE(8,8) // DEFLATE
  local.writeUInt16LE(33,12) // Fecha DOS fija, 1 de enero de 1980
  local.writeUInt32LE(crc32(html),14)
  local.writeUInt32LE(datos.length,18)
  local.writeUInt32LE(html.length,22)
  local.writeUInt16LE(nombre.length,26)

  const directorio=Buffer.alloc(46)
  directorio.writeUInt32LE(0x02014b50,0)
  directorio.writeUInt16LE(20,4)
  local.copy(directorio,6,4,30)
  const fin=Buffer.alloc(22)
  fin.writeUInt32LE(0x06054b50,0)
  fin.writeUInt16LE(1,8)
  fin.writeUInt16LE(1,10)
  fin.writeUInt32LE(directorio.length+nombre.length,12)
  fin.writeUInt32LE(local.length+nombre.length+datos.length,16)
  return Buffer.concat([local,nombre,datos,directorio,nombre,fin])
}
