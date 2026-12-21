import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInThisContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
import {dirname} from 'node:path'
process.chdir(dirname(fileURLToPath(import.meta.url)))
const html=readFileSync('Invernadero.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0].trim()
globalThis.document={addEventListener(){}}
new Function(js)
runInThisContext(js.slice(js.indexOf('\n')+1,js.lastIndexOf('\n')))
const code=html.split('application/octet-stream">')[1].split('<')[0]
const bytes=await inflar(new Blob([Buffer.from(code,'base64')]),'gzip')
assert.equal(await huella(bytes),runInThisContext('incluido'))
assert.ok(juego(bytes).includes('bancoHTML'))
console.log('Juego incluido y SHA-256 correctos',bytes.length)
assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926)
for(const name of process.argv.slice(2)){
 const blob=new Blob([readFileSync(name)])
 if(name.includes('invalido'))await assert.rejects(abrirZip(blob))
 else assert.deepEqual(await abrirZip(blob),bytes)
 console.log('OK',name)
}
assert.throws(()=>juego(new Uint8Array(200)))
assert.throws(()=>juego(bytes.slice(0,-150)))
await assert.rejects(inflar(new Blob([Buffer.from(code,'base64')]),'gzip',100000))
console.log('OK truncado, HTML inválido y límite de expansión')
// Prueba aislada del flujo de interfaz con almacenamiento y ventana simulados.
const controles=new Map()
let capa,tecla;const almacen=new Map()
globalThis.document.getElementById=id=>{
  if(!controles.has(id)) controles.set(id,{classList:{toggle(){}},querySelector(){return {textContent:''}},showModal(){this.open=true},close(){this.open=false}})
  return controles.get(id)
}
$('base').textContent=code
globalThis.document.createElement=name=>{
  if(name==='canvas')return {getContext:()=>({getExtension:()=>null})}
  assert.equal(name,'iframe')
  return {focus(){},remove(){capa=null},contentDocument:{exitPointerLock(){}},contentWindow:{addEventListener:(evento,f)=>tecla=f}}
}
globalThis.document.body={append(node){capa=node;node.onload()}}
globalThis.dbPrueba={transaction(){
 const t={objectStore(){return {
  get:k=>({result:almacen.get(k)}),put:(x,k)=>{almacen.set(k,structuredClone(x));return {}},delete:k=>{almacen.delete(k);return {}}
 }}}
 queueMicrotask(()=>t.oncomplete())
 return t
}}
runInThisContext('db=dbPrueba; confirmar=async()=>true')
listo()
const volver=()=>tecla({code:'F8',preventDefault(){},stopImmediatePropagation(){}})
await jugar()
assert.equal(capa.srcdoc,juego(bytes))
await volver()
assert.equal(capa,null)
const actualizacion=new File([bytes,'\n'], 'Invernadero.html')
await cambiar(actualizacion)
assert.equal(capa.srcdoc,juego(bytes)+'\n')
assert.equal((await version('leer')).hash,await huella(new Uint8Array(await actualizacion.arrayBuffer())))
await volver()
await cambiar(actualizacion)
assert.ok($('resultado').textContent.includes('Ya tienes'))
await cambiar(null)
assert.equal(await version('leer'),undefined)
await jugar()
assert.equal(capa.srcdoc,juego(bytes))
console.log('OK flujo simulado de inicio, F8, actualización, duplicado, restauración y reapertura')
await volver()
assert.equal(await idGit(new TextEncoder().encode('hello world\n')),'3b18e512dba79e4c8300dd08aeb37f8e728b8dad')
const a='a'.repeat(40),b='b'.repeat(40),c='c'.repeat(40)
const primera=Buffer.concat([bytes,Buffer.from('\n')])
const segunda=Buffer.concat([bytes,Buffer.from('\n\n')])
const f1=await idGit(primera), f2=await idGit(segunda)
const rutaRaw='https://raw.githubusercontent.com/dbastias37/invernadero/'
let commits=[a],descargas=0,consultas=0,estadoAPI=200,corrupto=false
const api='https://api.github.com/repos/dbastias37/invernadero'
globalThis.fetch=async (url,opts)=>{
  assert.equal(opts.redirect,'error')
  assert.equal(opts.credentials,'omit')
  assert.equal(opts.cache,'no-store')
  assert.equal(new Headers(opts.headers).has('Authorization'),false)
  assert(url.startsWith(api+'/')||url.startsWith(rutaRaw))
  const ruta=url.slice(api.length)
  if(estadoAPI!==200)return new Response('',{status:estadoAPI})
  if(ruta==='/commits?sha=main&per_page=1'){
    consultas++
    return Response.json([{sha:commits.length>1?commits.shift():commits[0]}])
  }
  if(ruta.startsWith('/contents/dist?ref=')){
    const rev=ruta.split('=')[1]
    assert([a,b,c].includes(rev))
    return Response.json([{type:'file',path:'dist/index.html',size:rev===a?primera.length:segunda.length,sha:rev===a?f1:f2}])
  }
  assert([a,b,c].map(rev=>rutaRaw+rev+'/dist/index.html').includes(url))
  descargas++
  const blob=Buffer.from(url===rutaRaw+a+'/dist/index.html'?primera:segunda)
  if(corrupto==='corte')return new Response(blob.subarray(0,2020))
  if(corrupto)blob[101]^=1
  return new Response(blob)
}
assert(!html.includes('github_pat_')&&!html.includes('id="token"'))
globalThis.localStorage={setItem(){},removeItem(){}}
runInThisContext('abrirDB=async()=>dbPrueba')
almacen.set('acceso',{viejo:true})
await iniciar()
assert(!almacen.has('acceso'))
assert(!capa)
assert.equal(descargas,1)
await sincronizar(true)
assert.equal(capa?.srcdoc?.length,juego(primera).length,$('estado').textContent)
assert.equal(almacen.get('actual').commit,a)
assert.equal(descargas,1)
await volver()
await sincronizar(true)
assert.equal(descargas,1)
assert(capa)
await volver()
commits=[b]
corrupto=true
await sincronizar(true)
assert(!capa)
assert.equal(almacen.get('actual').commit,a)
assert.match($('estado').textContent,/no coincide/)
corrupto='corte'
await sincronizar(true)
assert.match($('estado').textContent,/interrumpió/)
assert(!capa)
assert.equal(almacen.get('actual').commit,a)
corrupto=false
commits=[b,c,c]
await sincronizar(true)
assert(capa)
assert.equal(almacen.get('actual').commit,c)
assert.equal(descargas,4)
assert.equal(capa.srcdoc.length,juego(segunda).length)
await volver()
for(const code of [401,403,404,429,500]){
 estadoAPI=code
 await sincronizar(true)
 assert(!capa)
 assert.equal(almacen.get('actual').commit,c)
 assert.equal($('jugar').disabled,false)
 assert(!almacen.has('acceso'))
}
estadoAPI=200
commits=[a,b,b]
await sincronizar(true)
assert.equal(almacen.get('actual').commit,b)
assert.equal(capa.srcdoc.length,juego(segunda).length)
await volver()
const antes=descargas
const chequeo=sincronizar()
await sincronizar(true)
await chequeo
assert(capa)
assert.equal(descargas,antes)
await volver()
globalThis.fetch=(url,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
const cancelable=sincronizar()
cancelar()
await cancelable
assert.match($('estado').textContent,/cancelada/)
assert(!almacen.has('acceso'))
assert.equal(almacen.get('actual').commit,b)
await jugar()
assert(capa)
console.log('OK GitHub simulado, migración sin credenciales, apertura en espera, cancelación, descarga, corrupción, errores, main cambiante, desconexión y modo local')
