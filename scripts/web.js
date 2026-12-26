import { copyFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const raiz = fileURLToPath(new URL('../', import.meta.url))
const launcher = 'descargas/Invernadero-Windows-x64.zip'
const recursos = [
  'web/portada.js', 'web/portada.css', 'web/borde.svg', 'web/rama.svg',
  'web/fuentes/DMSans_400Regular.woff2', 'web/fuentes/DMSans_700Bold.woff2',
  'web/fuentes/Fraunces_700Bold.woff2', 'web/fuentes/Fraunces_400Regular_Italic.woff2',
  'web/fuentes/dm-sans-LICENSE.txt', 'web/fuentes/fraunces-LICENSE.txt',
  'CREDITOS_AUDIO.md', 'launcher/portada.webp', 'launcher/icono.svg', launcher,
  'src/musica.js', 'src/audio/partituras.js', 'src/audio/taller.js', 'src/audio/pulsos.js',
  'src/audio/canciones.js', 'src/audio/disco.js', 'src/audio/arreglos.js', 'src/audio/instrumentos.js', 'src/audio/muestras.js'
]

// El Taller y el launcher usan dist/index.html. El servidor solo debe publicar exportar/web.
export async function prepararWeb(destino) {
  const [portada, juego, zip] = await Promise.all([
    readFile(join(raiz, 'index.html'), 'utf8'),
    readFile(join(raiz, 'dist/index.html')),
    stat(join(raiz, launcher))
  ])
  if (!juego.includes('name="invernadero-guardado"') || !juego.includes('id="bancoHTML"')
      || !juego.subarray(-50).toString().trimEnd().endsWith('</html>')) {
    throw new Error('Falta la compilación de Invernadero. Ejecuta npm run build.')
  }
  const entrada = 'data-archivo="dist/index.html"'
  if (!portada.includes(entrada)) throw new Error('Revisa la entrada de la demo en la portada.')
  const html = portada.replace(entrada, 'data-archivo="demo.bin"')
    .replace(/ZIP de [\d,]+ MB/, 'ZIP de ' + (zip.size / 1000000).toFixed(1).replace('.', ',') + ' MB')
  await mkdir(destino, { recursive: true })
  const fotos = new Set([...html.matchAll(/(?:href|src)="(capturas\/web\/[a-z0-9-]+\.webp)"/g)].map(m => m[1]))
  for (const ruta of [...recursos, ...fotos]) {
    const archivo = join(destino, ruta)
    await mkdir(dirname(archivo), { recursive: true })
    await copyFile(join(raiz, ruta), archivo)
  }
  // Un recurso comprimido evita servir otra página navegable y reduce la transferencia.
  await writeFile(join(destino, 'demo.bin'), gzipSync(juego))
  await writeFile(join(destino, 'index.html'), html)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const destino = join(raiz, 'exportar/web')
  await rm(destino, { recursive: true, force: true })
  await prepararWeb(destino)
  console.log('Portada lista. Publica solo exportar/web/.')
}
