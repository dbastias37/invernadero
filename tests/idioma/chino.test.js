import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chino,ingles,cambiarIdioma,traducir} from '../../src/idioma/texto.js'
import {ajustarLineas} from '../../src/idioma/lineas.js'
import {catalogo} from '../../src/vivero/catalogo.js'
import {cuidados} from '../../src/plantipedia/cultivo.js'
import {propagacion} from '../../src/plantipedia/propagacion.js'
import {crearIndice,buscar} from '../../src/plantipedia/indice.js'
import {tipos,totales,frase} from '../../src/barrio/voces.js'
import {describe} from '../../src/barrio/jornada.js'
import {patronNombre} from '../../src/campana/nombre.js'

test('los seis catálogos chinos cubren los mismos textos y conservan las variables',()=>{
 const campos=s=>s.match(/\{\d+\}/g)?.sort()||[]
 for(const nombre of ['interfaz','historia','juego','botanica','especies','formatos']){
  const leer=lang=>JSON.parse(readFileSync(new URL('../../src/idioma/'+lang+'/'+nombre+'.json',import.meta.url)))
  const en=leer('en'),zh=leer('zh-CN')
  assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort())
  for(const [k,v] of Object.entries(zh)){
   assert.ok(v.trim(),k)
   assert.deepEqual(campos(v),campos(k),k)
   assert.doesNotMatch(v.replace(/\{\d+\}/g,''),/[{}\\�]/u,k)
  }
 }
})
test('cambiar a chino y volver conserva el nombre de la florería, los precios y las fechas',()=>{
 assert.ok(patronNombre.test('花间小店 26'))
 assert.ok(!patronNombre.test('花'.repeat(27)))
 assert.ok(!patronNombre.test('<花>'))
 try{
  cambiarIdioma('zh-CN')
  assert.equal(traducir('Configuración'),'设置')
  assert.equal(traducir('Miércoles 5 de agosto'),'8月5日 星期三')
  assert.equal(traducir('Partida guardada · Girasol · Espacio 3'),'游戏已保存 · Girasol · 存档位 3')
  assert.equal(traducir('Enter · Guardar y cerrar'),'Enter · 保存并关闭')
  assert.match(traducir('¿Me encargas un sobre de Rúcula? Sale $2.190.'),/芝麻菜.*\$2\.190/)
  cambiarIdioma('en')
  assert.equal(traducir('Girasol'),'Sunflower')
 }finally{cambiarIdioma('es')}
 assert.equal(traducir('Girasol'),'Girasol')
})
test('la guía china respeta el nombre científico y las cantidades de cada especie',()=>{
 for(const f of catalogo){
  assert.match(chino(f.nombre),/\p{Script=Han}/u)
  if(f.latin!==f.nombre)assert.equal(chino(f.latin),f.latin)
  for(const k of ['semilla','flor','rasgo','adulta','producto']){
   if(!f[k])continue
   const t=chino(f[k])
   assert.match(t,/\p{Script=Han}/u,f.nombre+' · '+k)
   assert.deepEqual(t.match(/[0-9]+/g),f[k].match(/[0-9]+/g),f.clave+' · '+k)
  }
  for(const [k,s] of Object.entries({...cuidados(f),...propagacion(f)})){
   if(typeof s!=='string')continue
   const t=chino(s)
   assert.match(t,/\p{Script=Han}/u,f.nombre+' · '+k)
   if(['riego','nutricion','explicacion','ambiente','suelo'].includes(k)){
    assert.deepEqual(t.match(/[0-9]+/g),s.match(/[0-9]+/g),f.clave+' · '+k)
   }
  }
 }
})
test('el buscador admite sinogramas, nombres científicos, inglés y rasgos de cuidado',()=>{
 cambiarIdioma('zh-CN')
 try{
  const indice=crearIndice()
  const por=texto=>buscar(indice,{texto})[0].f.nombre
  for(const s of ['向日葵','Helianthus annuus',ingles('Girasol'),'Girasol'])assert.equal(por(s),'Girasol')
  const plantas=buscar(indice,{texto:'耐旱'})
  assert.ok(plantas.length&&plantas.every(r=>r.venta.rasgos.includes('poco')))
 }finally{cambiarIdioma('es')}
})
test('los pedidos de los vecinos conservan las cantidades, las especies y los presupuestos',()=>{
 const rasgos=describe(['sol','poco','compacta'])
 assert.equal(chino(rasgos),'耐直射光、偶尔浇水就行、不占地方')
 for(const tipo of tipos)for(let i=0;i<totales[tipo];i++){
  const s=frase(tipo,{planta:'Girasol',anterior:'Girasol',ofrecida:'Girasol',cantidad:3,presupuesto:'$19.900',rasgos},i)
  const t=chino(s)
  assert.match(t,/\p{Script=Han}/u,s)
  assert.doesNotMatch(t,/Girasol|que aguante|que pueda regar| y que |[¿¡]/)
  if(s.includes('$19.900'))assert.ok(t.includes('$19.900'),t)
  if(s.includes('Girasol'))assert.ok(t.includes('向日葵'),t)
 }
})
test('el notebook divide los párrafos chinos sin cortar teclas ni dejar signos sueltos',()=>{
 const b={measureText:t=>({width:t.length})}
 const s='去花店看看吧，按 Enter 确认。'
 const lineas=ajustarLineas(b,s,6)
 assert.ok(lineas.every(l=>l.length<=6&&!/^[。，]/u.test(l)))
 assert.ok(lineas.some(l=>l.includes('Enter')))
 assert.equal(lineas.join('').replaceAll(' ',''),s.replaceAll(' ',''))
 assert.deepEqual(ajustarLineas(b,'Tu primera flor',10),['Tu primera','flor'])
})
