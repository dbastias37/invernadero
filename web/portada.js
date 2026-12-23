const buscar = selector => document.querySelector(selector)
const todos = selector => document.querySelectorAll(selector)

const menu = buscar('#menu')
const navegacion = buscar('#navegacion')
function mostrarMenu(abierto) {
  menu.classList.toggle('abierto', abierto)
  navegacion.setAttribute('aria-expanded', String(abierto))
  if (abierto) menu.querySelector('a').focus()
}
navegacion.onclick = () => mostrarMenu(!menu.classList.contains('abierto'))
document.addEventListener('click', evento => {
  if (!navegacion.contains(evento.target)) mostrarMenu(false)
})
document.addEventListener('focusin', evento => {
  if (!menu.contains(evento.target) && evento.target !== navegacion) mostrarMenu(false)
})
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && menu.classList.contains('abierto')) {
    mostrarMenu(false)
    navegacion.focus()
  }
})

// La música del menú se importa únicamente si se pide escucharla.
const sonido = buscar('#sonido')
let musica
function silenciar() {
  musica?.destruir()
  musica = null
  sonido.setAttribute('aria-pressed', 'false')
  sonido.title = 'Activar música del juego'
}
sonido.onclick = async () => {
  if (musica) return silenciar()
  sonido.disabled = true
  const aviso = buscar('#aviso-sonido')
  aviso.textContent = ''
  try {
    const { crearMusica } = await import('../src/musica.js')
    if (!demo.hidden) return
    if (!window.AudioContext && !window.webkitAudioContext) throw new Error()
    musica = crearMusica()
    musica.ajustar({ musica: .4, ambiente: .35 })
    musica.iniciar()
    sonido.setAttribute('aria-pressed', 'true')
    sonido.title = 'Silenciar música'
  } catch {
    silenciar()
    aviso.textContent = 'No se pudo reproducir la música.'
    setTimeout(() => { aviso.textContent = '' }, 4000)
  } finally {
    sonido.disabled = false
  }
}

buscar('.hero a[download]').onclick = () => {
  buscar('#ayuda-descarga').hidden = false
}

const galeria = buscar('#galeria')
const captura = buscar('#captura')
const escenas = [...todos('.relato article')]
const primera = { url: captura.src, alt: captura.alt }
const numero = n => String(n).padStart(2, '0')
let indice = 0
function cambiar(paso) {
  indice = (indice + paso + escenas.length) % escenas.length
  const escena = escenas[indice].dataset
  escenas.forEach((item, i) => { item.hidden = i !== indice })
  captura.src = escena.foto ? 'capturas/' + escena.foto + '.jpg' : primera.url
  captura.alt = escena.alt || primera.alt
  if (galeria.open) {
    const ampliada = galeria.querySelector('img')
    ampliada.alt = captura.alt
    ampliada.src = captura.src
  }
  for (const texto of todos('.contador')) texto.textContent = numero(indice + 1) + ' / ' + numero(escenas.length)
}
for (const boton of todos('.anterior')) boton.onclick = () => cambiar(-1)
for (const boton of todos('.siguiente')) boton.onclick = () => cambiar(1)
buscar('#ver-foto').onclick = () => {
  galeria.showModal()
  cambiar(0)
}
buscar('#galeria .cerrar').onclick = () => galeria.close()
galeria.onclick = evento => { if (evento.target === galeria) galeria.close() }
for (const zona of [galeria, buscar('#el-juego')]) {
  zona.onkeydown = evento => {
    if (evento.key === 'ArrowRight') cambiar(1)
    if (evento.key === 'ArrowLeft') cambiar(-1)
  }
}

const portada = buscar('#portada')
const demo = buscar('#demo')
const estado = buscar('#estado')
const mensaje = estado.querySelector('p')
const pantalla = buscar('#pantalla')
const reintentar = buscar('#reintentar')
const salida = buscar('#salir')
let inicio, carga, juego

// El documento autónomo conserva el origen y el almacenamiento de la portada.
// No hay rutas de juego ni parámetros que lo inicien al visitar o recargar la web.
async function jugar() {
  silenciar()
  portada.inert = true
  demo.hidden = false
  estado.hidden = false
  reintentar.hidden = true
  mensaje.textContent = 'Abriendo el invernadero…'
  mensaje.focus({ preventScroll: true })
  const solicitud = new AbortController()
  carga = solicitud
  const limite = setTimeout(() => solicitud.abort(), 120000)
  try {
    if (location.protocol === 'file:') {
      mensaje.textContent = 'La demo necesita un servidor web. Para jugar sin conexión, usa el launcher para Windows.'
      return
    }
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    if (!window.DecompressionStream || !gl) {
      mensaje.textContent = 'Para jugar, usa Chrome o Edge actualizado con WebGL 2 y aceleración gráfica.'
      return
    }
    const archivo = demo.dataset.archivo
    const respuesta = await fetch(archivo, { signal: solicitud.signal, cache: 'no-cache' })
    if (!respuesta.ok) throw new Error('No se encontró la demo.')
    const html = archivo.endsWith('.bin')
      ? await new Response(respuesta.body.pipeThrough(new DecompressionStream('gzip'))).text()
      : await respuesta.text()
    if (carga !== solicitud) return
    if (!html.includes('name="invernadero-guardado"') || !html.includes('id="bancoHTML"') ||
        !html.trimEnd().endsWith('</html>')) throw new Error('Descarga incompleta.')
    const marco = document.createElement('iframe')
    marco.title = 'Invernadero'
    marco.allow = 'fullscreen; autoplay; gamepad'
    marco.allowFullscreen = true
    marco.srcdoc = html
    marco.onload = () => {
      if (marco !== juego) return
      marco.focus()
      marco.contentWindow.addEventListener('keydown', evento => {
        if (evento.code === 'F8' && !evento.repeat) {
          evento.preventDefault()
          pedirSalida()
        }
      }, true)
    }
    juego = marco
    estado.hidden = true
    pantalla.hidden = !document.fullscreenEnabled
    demo.append(marco)
  } catch {
    if (carga !== solicitud) return
    mensaje.textContent = 'No se pudo cargar la demo. Revisa tu conexión y vuelve a intentarlo.'
    reintentar.hidden = false
  } finally {
    clearTimeout(limite)
  }
}
function volver() {
  const solicitud = carga
  carga = null
  solicitud?.abort()
  // Retirar un iframe no siempre dispara pagehide. El juego lo usa para guardar la posición.
  if (juego) {
    juego.contentWindow.dispatchEvent(new Event('pagehide'))
    juego.remove()
    juego = null
  }
  pantalla.hidden = true
  demo.hidden = true
  portada.inert = false
  inicio.focus({ preventScroll: true })
}
async function pedirSalida() {
  if (!juego) return volver()
  if (salida.open) return
  juego.contentDocument.exitPointerLock?.()
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
  salida.returnValue = 'seguir'
  salida.showModal()
}
salida.onclose = () => {
  if (salida.returnValue === 'salir') volver()
  else juego?.focus()
}
pantalla.onclick = async () => {
  try { await juego.requestFullscreen() }
  catch { pantalla.hidden = true }
  juego?.focus()
}
buscar('#volver').onclick = pedirSalida
reintentar.onclick = jugar
for (const boton of todos('[data-jugar]')) {
  boton.onclick = () => {
    inicio = boton
    jugar()
  }
}
