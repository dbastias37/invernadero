import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cambiarIdioma,traducir,japones,frances} from '../../src/idioma/texto.js'
import {ajustarLineas} from '../../src/idioma/lineas.js'
import {filtrar} from '../../src/idioma/busqueda.js'
import {patronNombre} from '../../src/campana/nombre.js'
import {crearIndice,buscar} from '../../src/plantipedia/indice.js'
import {cuidados} from '../../src/plantipedia/cultivo.js'
import {propagacion} from '../../src/plantipedia/propagacion.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {tipos,totales,frase} from '../../src/barrio/voces.js'
import {describe} from '../../src/barrio/jornada.js'
import {atajos} from '../../src/menu/ayudas.js'

for(const [codigo,t,girasol,rucula] of [['ja',japones,'ヒマワリ','ルッコラ'],['fr',frances,'Tournesol','Roquette']]){
 test(codigo+' · textos completos, sin marcadores perdidos ni caracteres de sustitución',()=>{
  const campos=s=>s.match(/\{\d+\}/g)?.sort()||[]
  for(const nombre of ['interfaz','historia','juego','botanica','especies','formatos']){
   const leer=lang=>JSON.parse(readFileSync(new URL('../../src/idioma/'+lang+'/'+nombre+'.json',import.meta.url)))
   const en=leer('en'),destino=leer(codigo)
   assert.deepEqual(Object.keys(destino).sort(),Object.keys(en).sort())
   for(const [k,v] of Object.entries(destino)){
    assert.ok(v.trim(),k)
    assert.deepEqual(campos(v),campos(k),k)
    assert.doesNotMatch(v.replace(/\{\d+\}/g,''),/[{}\\�⁇▁]|&(?:amp|quot|apos);/u,k)
    for(const nombre of ['Cata','Amiga','Q-Express','Casa&Jardín']){
     if(k.includes(nombre))assert.ok(v.includes(nombre),k+' → '+v)
    }
   }
  }
 })
 test(codigo+' · nombres científicos y valores de las fichas de cultivo',()=>{
  for(const f of catalogo){
   if(f.latin!==f.nombre)assert.equal(t(f.latin),f.latin)
   if(codigo==='ja')assert.match(t(f.nombre),/[\p{Script=Han}\p{Script=Katakana}]/u)
   for(const valor of [f.semilla,f.flor,f.rasgo,f.adulta,f.producto,...Object.values(cuidados(f)),...Object.values(propagacion(f))]){
    if(!valor||typeof valor!=='string')continue
    const visible=t(valor)
    assert.deepEqual(visible.match(/\d+/g),valor.match(/\d+/g),f.clave+' · '+valor+' → '+visible)
   }
  }
 })
 test(codigo+' · los encargos y las conversaciones mantienen plantas y precios',()=>{
  const pedido=t('¿Me encargas un sobre de Rúcula? Sale $2.190.')
  assert.ok(pedido.includes(rucula)&&pedido.includes('$2.190'),pedido)
  const rasgos=describe(['sol','poco','compacta'])
  for(const tipo of tipos)for(let i=0;i<totales[tipo];i++){
   const original=frase(tipo,{planta:'Girasol',anterior:'Girasol',ofrecida:'Girasol',cantidad:3,presupuesto:'$19.900',rasgos},i)
   const visible=t(original)
   assert.doesNotMatch(visible,/Girasol|que aguante|que pueda regar| y que |[¿¡{}]/)
   if(original.includes('$19.900'))assert.ok(visible.includes('$19.900'),visible)
   if(original.includes('Girasol'))assert.ok(visible.includes(girasol),visible)
   if(/\b3\b/.test(original))assert.ok(visible.includes('3'),visible)
  }
 })
}
test('el selector conserva el nombre escrito por el jugador, los atajos y las fechas',()=>{
 try{
  assert.ok(patronNombre.test('L’Échappée'))
  assert.ok(patronNombre.test('ひまわり堂'))
  assert.ok(!patronNombre.test('<はな>'))
  cambiarIdioma('ja')
  assert.equal(traducir('Configuración'),'設定')
  assert.equal(traducir('Partida guardada · Girasol · Espacio 2'),'セーブしました · Girasol · スロット 2')
  assert.equal(traducir('Miércoles 5 de agosto'),'8月5日 水曜日')
  assert.match(atajos('Abre el notebook con E. Elige A para sustrato o D para turba y confirma con Enter.',()=> 'U'),/<kbd>U<\/kbd>で/)
  cambiarIdioma('fr')
  assert.equal(traducir('Configuración'),'Paramètres')
  assert.equal(traducir('Miércoles 5 de agosto'),'Mercredi 5 août')
  assert.equal(traducir('1 de enero'),'1er janvier')
  assert.equal(traducir('Partida guardada · Girasol · Espacio 2'),'Partie sauvegardée · Girasol · Emplacement 2')
  cambiarIdioma('es')
  assert.equal(traducir('Girasol'),'Girasol')
 }finally{cambiarIdioma('es')}
})
test('la búsqueda acepta los dos silabarios japoneses, acentos franceses y rasgos de cultivo',()=>{
 assert.equal(filtrar('バジル'),filtrar('は\u3099じる'))
 assert.notEqual(filtrar('は'),filtrar('ば'))
 assert.equal(filtrar('Œillet'),filtrar('oeillet'))
 const indice=crearIndice()
 for(const texto of ['ヒマワリ','ひまわり','Tournesol','向日葵','Sunflower','Helianthus annuus','Girasol']){
  assert.equal(buscar(indice,{texto})[0].f.nombre,'Girasol',texto)
 }
 assert.equal(buscar(indice,{texto:'Epinard'})[0].f.nombre,'Espinaca')
 for(const texto of ['乾燥に強い','水やり少なめ','peu d’eau']){
  const resultados=buscar(indice,{texto})
  assert.ok(resultados.length&&resultados.every(r=>r.venta.rasgos.includes('poco')),texto)
 }
})
test('el notebook corta el japonés entre caracteres y conserva la puntuación y el nombre de las teclas',()=>{
 const b={measureText:t=>({width:t.length})}
 const s='ひまわりに水をやろう。「Enter」を押してね！'
 const lineas=ajustarLineas(b,s,7)
 assert.ok(lineas.every(l=>l.length<=7&&!/^[、。！？」]/u.test(l)))
 assert.ok(lineas.some(l=>l.includes('Enter')))
 assert.equal(lineas.join(''),s)
})
