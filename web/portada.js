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

// El mosaico estático también sirve para ampliar la imagen sin gastar datos en el video.
const crecimiento = buscar('#especies video')
const animar = buscar('#animar-especies')
if (crecimiento.canPlayType('video/mp4')) {
  const texto = animar.querySelector('span')
  const simbolo = animar.querySelector('use')
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)')
  let observador
  function actualizarControl() {
    const pausa = crecimiento.paused
    crecimiento.hidden = crecimiento.ended || !crecimiento.currentTime && pausa
    simbolo.setAttribute('href', pausa ? '#play' : '#pausa')
    texto.textContent = !pausa ? 'Pausar animación' : crecimiento.ended ? 'Volver a ver' :
      crecimiento.currentTime ? 'Continuar animación' : 'Ver cómo crecen'
  }
  function reproducir() {
    observador?.disconnect()
    crecimiento.play().catch(actualizarControl)
  }
  crecimiento.onplaying = crecimiento.onpause = crecimiento.onended = actualizarControl
  crecimiento.onerror = () => {
    crecimiento.hidden = animar.hidden = true
    observador?.disconnect()
  }
  animar.hidden = false
  animar.onclick = () => crecimiento.paused ? reproducir() : crecimiento.pause()
  if (!menosMovimiento.matches && !navigator.connection?.saveData && 'IntersectionObserver' in window) {
    observador = new IntersectionObserver(([entrada]) => {
      if (entrada.intersectionRatio >= .5 && !menosMovimiento.matches) reproducir()
    }, { threshold: .5 })
    observador.observe(buscar('#especies .foto'))
  }
}

// Las fotos enlazan al archivo original incluso sin JavaScript.
const galeria = buscar('#galeria')
const ampliada = galeria.querySelector('img')
const escenas = [...todos('a[data-titulo]')]
const numero = n => String(n).padStart(2, '0')
let indice = 0
function mostrarFoto(posicion) {
  indice = (posicion + escenas.length) % escenas.length
  const enlace = escenas[indice]
  ampliada.alt = enlace.dataset.alt || enlace.querySelector('img').alt
  ampliada.src = enlace.href
  buscar('#pie-foto').textContent = enlace.dataset.titulo
  buscar('#galeria .contador').textContent = numero(indice + 1) + ' / ' + numero(escenas.length)
}
function abrirGaleria(posicion) {
  mostrarFoto(posicion)
  galeria.showModal()
}
escenas.forEach((enlace, i) => {
  enlace.onclick = evento => {
    if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.shiftKey) return
    evento.preventDefault()
    abrirGaleria(i)
  }
})
const album = buscar('#ver-foto')
album.hidden = false
album.onclick = () => abrirGaleria(0)
buscar('#galeria .anterior').onclick = () => mostrarFoto(indice - 1)
buscar('#galeria .siguiente').onclick = () => mostrarFoto(indice + 1)
buscar('#galeria .cerrar').onclick = () => galeria.close()
galeria.onclick = evento => { if (evento.target === galeria) galeria.close() }
galeria.onkeydown = evento => {
  if (evento.key === 'ArrowRight') mostrarFoto(indice + 1)
  if (evento.key === 'ArrowLeft') mostrarFoto(indice - 1)
}
let toque
ampliada.ontouchstart = evento => {
  toque = evento.touches.length === 1 ? evento.touches[0] : null
}
ampliada.ontouchend = evento => {
  if (!toque) return
  const fin = evento.changedTouches[0]
  const dx = fin.clientX - toque.clientX
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(fin.clientY - toque.clientY)) {
    mostrarFoto(indice + (dx < 0 ? 1 : -1))
  }
  toque = null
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
