import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, posix } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { prepararWeb } from '../../scripts/web.js'

test('Web · solo la portada es navegable y los recursos salen de la misma versión', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'invernadero-web-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const juego = await readFile('dist/index.html')
  await prepararWeb(dir)
  const archivos = (await readdir(dir, { recursive: true })).map(p => p.replaceAll('\\', '/'))
  assert.deepEqual(archivos.filter(p => /\.html?$/i.test(p)), ['index.html'])
  const html = await readFile(join(dir, 'index.html'), 'utf8')
  assert.match(html, /data-jugar/)
  assert.match(html, /data-archivo="demo\.bin"/)
  assert.doesNotMatch(html, /bancoHTML|dist\/index\.html|jugar\/Invernadero|(?:src|href)="demo\.bin"/)
  // Solo el widget oficial es estático. El marco de la partida se crea al jugar.
  const pagina = 'https://diegobastias92.itch.io/invernadero-un-juego-de-plantas'
  const widget = 'https://itch.io/embed/5820782?linkback=true&amp;bg_color=c7fec8&amp;fg_color=000000&amp;link_color=327345&amp;border_color=000000'
  const marcos = html.match(/<iframe\b[^>]*>/g) || []
  assert.equal(marcos.length, 1)
  assert.ok(marcos[0].includes('src="' + widget + '"'))
  assert.match(marcos[0], /title="[^"]+"/)
  assert.match(marcos[0], /loading="lazy"/)
  const itch = html.split('<section id="itchio"')[1].split('</section>')[0]
  assert.ok(itch.includes(marcos[0]))
  assert.ok(itch.includes('href="' + pagina + '" target="_blank"'))
  assert.ok(itch.includes('src="web/banner-itchio.jpg"'))
  const cultivo = html.split('<section id="cultivo"')[1].split('</section>')[0]
  assert.ok(cultivo.includes('href="capturas/web/300-especies.webp"'))
  assert.match(cultivo, /<video [^>]*src="web\/300-especies\.mp4"[^>]*preload="none"/)
  for (const recurso of ['web/banner-itchio.jpg', 'web/300-especies.mp4', 'capturas/web/300-especies.webp']) {
    assert.ok((await readFile(join(dir, recurso))).equals(await readFile(recurso)), recurso)
  }
  assert.ok(gunzipSync(await readFile(join(dir, 'demo.bin'))).equals(juego))
  assert.ok((await readFile('dist/index.html')).equals(juego))

  const zip = 'descargas/Invernadero-Windows-x64.zip'
  const copia = await readFile(join(dir, zip))
  assert.ok(copia.equals(await readFile(zip)))
  assert.ok(copia.includes('Invernadero.exe'))
  const descargas = [...html.matchAll(/href="([^"]+)" download/g)].map(m => m[1])
  assert.deepEqual(descargas, [zip, zip])

  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (ref.startsWith('#')) assert.ok(html.includes('id="' + ref.slice(1) + '"'), ref)
    else if (ref.startsWith('https:')) assert.ok([pagina, pagina + '#download', widget].includes(ref), ref)
    else assert.ok(archivos.includes(ref), ref)
  }
  const fotos = [...html.matchAll(/href="([^"]+)" data-titulo="[^"]+"/g)].map(m => m[1])
  assert.ok(fotos.length >= 22)
  const bigotes = 'capturas/web/bigotes.webp'
  assert.equal(fotos.filter(f => f === bigotes).length, 1)
  const amiga = html.split('<section id="amiga"')[1].split('</section>')[0]
  assert.ok(amiga.includes('src="' + bigotes + '"'))
  assert.ok((await readFile(join(dir, bigotes))).equals(await readFile(bigotes)))
  assert.deepEqual(fotos.sort(), archivos.filter(p => p.startsWith('capturas/web/')).sort())
  for (const ruta of fotos) {
    const foto = await readFile(join(dir, ruta))
    assert.equal(foto.toString('ascii', 8, 12), 'WEBP', ruta)
  }
  const css = await readFile(join(dir, 'web/portada.css'), 'utf8')
  for (const [, url] of css.matchAll(/url\(([^)]+)\)/g)) {
    assert.ok(archivos.includes(posix.join('web', url)), url)
  }
  for (const archivo of archivos.filter(a => a.endsWith('.js'))) {
    const js = await readFile(join(dir, archivo), 'utf8')
    for (const [, ruta] of js.matchAll(/(?:from\s+|import\()['"]([.][^'"]+)['"]/g)) {
      assert.ok(archivos.includes(posix.join(posix.dirname(archivo), ruta)), ruta)
    }
  }
})
