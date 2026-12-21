// Consulta sin credenciales a la API y descarga real del juego usando el código empaquetado.
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import assert from 'node:assert/strict'
const html=readFileSync(new URL('Invernadero.html',import.meta.url),'utf8')
const js=html.split('<script>')[1].split('</script>')[0].trim()
globalThis.document={addEventListener(){}}
runInThisContext(js.slice(js.indexOf('\n')+1,js.lastIndexOf('\n')))
const original=globalThis.fetch
globalThis.fetch=(url,opts)=>{
  assert.equal(opts.credentials,'omit')
  assert(!new Headers(opts.headers).has('Authorization'))
  assert(['api.github.com','raw.githubusercontent.com'].includes(new URL(url).hostname))
  return original(url,opts)
}
const signal=AbortSignal.timeout(90000)
const head=await cabecera(signal)
const info=await archivo(head,signal)
console.log('GitHub público',info)
const copia=await descargar(info,signal,()=>{})
assert.equal(copia.commit,await cabecera(signal))
if(runInThisContext('revisionIncluida')===head){
  assert.equal(copia.hash,runInThisContext('incluido'))
  assert.equal(copia.blob,runInThisContext('objetoIncluido'))
}
console.log('Descarga pública íntegra y estable',copia.hash)
