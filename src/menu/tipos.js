// Compartir las dos familias con el banco botánico, incluso al jugar sin red.
import fuentes from '../fachada/letras.json' with {type:'json'}
import chino from '../../web/fuentes/InvernaderoSC.woff2'
import regular from '../../web/fuentes/DMSans_400Regular.woff2'
import negrita from '../../web/fuentes/DMSans_700Bold.woff2'

export function instalarTipos(doc){
 // Registrar el mismo subconjunto también para los lienzos y rótulos que
 // especifican directamente una de las dos familias del juego.
 const cjk=['FlorSC','JardinHoja','DMInvernadero'].map(f=>
  '@font-face{font-family:'+f+';src:url("'+chino+'") format("woff2");font-weight:400;unicode-range:U+3000-303F,U+3400-9FFF,U+FF00-FFEF}'
 ).join('')
 const estilo=doc.createElement('style')
 estilo.id='tiposInvernadero'
 estilo.textContent=`
 @font-face{font-family:JardinHoja;src:url(data:font/ttf;base64,${fuentes.jardin}) format("truetype");font-weight:400}
 @font-face{font-family:DMInvernadero;src:url("${regular}") format("woff2");font-weight:400}
 @font-face{font-family:DMInvernadero;src:url("${negrita}") format("woff2");font-weight:700}
 ${cjk}
 :root{
  --iv-titulo:JardinHoja,FlorSC,Georgia,serif;
  --iv-texto:DMInvernadero,FlorSC,Arial,sans-serif;
  --iv-tinta:#143c32;--iv-oro:#ffda83;--iv-crema:#fff6d8;--iv-laton:#ab783e;
  --iv-papel:linear-gradient(108deg,#ffedc5b0,#fff9e0bd 48%,#fff0caa6),repeating-linear-gradient(22deg,#a76d201c 0,transparent .8px,transparent 3px),#fff1cf;
  --iv-sombra:0 2px 4px #11170c,0 1px 8px #111b11;
 }
 body{font-family:var(--iv-texto)}
 `
 doc.head.append(estilo)
 // Los carteles del mundo se imprimen sobre lienzos al crear la escena.
 if(doc.fonts)return Promise.allSettled(['24px JardinHoja','16px DMInvernadero','700 16px DMInvernadero'].map(f=>doc.fonts.load(f)).concat(doc.fonts.load('16px FlorSC','简体中文')))
}
