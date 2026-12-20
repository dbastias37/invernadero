import {test} from 'node:test'
import assert from 'node:assert/strict'
import {adelantar,nueva,operar} from '../../src/vivero/motor.js'
import {pasosMarco} from '../../src/huerto/medio.js'
import {crearCampana} from '../../src/campana/index.js'

const posiciones=['celda-0','celda-1','sector-0','sector-1','vivero-0']
function banco(){
 let s=nueva()
 function act(tipo,lugar,extras={},valido=true){
  const r=operar(s,{tipo,lugar,manual:true,...extras},posiciones)
  assert.equal(r.ok,valido,tipo+' '+r.mensaje)
  if(!valido)assert.strictEqual(r.s,s)
  s=r.s
 }
 const vol=()=>s.sustrato+(s.medio?.mezcla||0)+Object.values(s.medio?.suelos||{}).reduce((n,t)=>n+t.ml,0)+Object.keys(s.plantas).reduce((n,k)=>n+(k.startsWith('sector-')?40000:k.startsWith('celda-')?100:1000),0)
 return {act,vol,get estado(){return s}}
}

test('Sustrato, agua y cepellón se conservan de la bandeja hasta la maceta',()=>{
 const b=banco(),{act,vol}=b
 const [c,,sector,,d]=posiciones
 const volcar=(lugar,ml)=>act('verterTierra',lugar,{ml})
 const plantar={clave:'F001'}
 act('regalo',null,{manual:false})
 act('plantar',c,plantar,false)
 act('verterTierra',c,{ml:30},false)
 act('abrirSaco')
 volcar(c,40)
 assert.equal(b.estado.sustrato,9960)
 act('alisar',c,{},false)
 volcar(c,150)
 assert.equal(b.estado.sustrato,9900)
 act('plantar',c,plantar,false)
 act('alisar',c)
 act('verterAgua',c,{ml:18,herramienta:'spray'})
 act('plantar',c,plantar)
 assert.equal(b.estado.plantas[c].agua,36)
 assert.equal(b.estado.medio.agua.spray,982)
 assert.equal(vol(),10000)
 assert.equal(b.estado.lotes['F001-0'],19)
 act('verterAgua',c,{ml:30,herramienta:'spray',id:1})
 act('verterTierra',sector,{ml:1000},false)
 act('armar',null,{paso:1},false)
 pasosMarco.forEach((_,paso)=>act('armar',null,{paso}))
 assert.equal(vol(),290000)
 act('armar',null,{paso:6},false)
 volcar(sector,50000)
 act('alisar',sector)
 const pasar=(lugar,destino,ok=true)=>act('trasplantar',lugar,{destino,id:1},ok)
 pasar(c,sector,false)
 adelantar(b.estado,150)
 const {edad,semillaVisual}=b.estado.plantas[c]
 assert.equal(edad,3)
 pasar(c,sector)
 assert.equal(b.estado.plantas[sector].semillaVisual,semillaVisual)
 assert.equal(vol(),290000)
 volcar(d,1100);act('alisar',d)
 pasar(sector,d,false)
 adelantar(b.estado,150)
 pasar(sector,d)
 assert.equal(b.estado.plantas[d].plaga,false)
 const descuidada=structuredClone(b.estado)
 descuidada.plantas[d].agua=0
 adelantar(descuidada,30)
 assert.equal(descuidada.plantas[d].plaga,true)
 const limpieza=operar(descuidada,{tipo:'revisar',lugar:d,id:1},posiciones)
 assert.equal(limpieza.ok,true)
 assert.equal(limpieza.s.plantas[d].plaga,false)
 assert.equal(b.estado.medio.suelos[sector].ml,39650)
 assert.equal(vol(),290000)
 adelantar(b.estado,60)
 assert.equal(b.estado.plantas[d].edad,5)
 act('vender',d,{manual:false,id:1})
 assert.equal(vol(),289000)
})
test('El agua de cada herramienta y los suministros parciales sobreviven al volver',()=>{
 const datos=new Map()
 const almacen={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)}
 const juego=crearCampana({almacen})
 assert.ok(juego.accion('nueva',{nombre:'La Dalia',fuente:'jardin'}).ok)
 const usar=(tipo,extra)=>juego.accion('vivero',{orden:{tipo,manual:true,lugar:'vivero-0',...extra},lugares:posiciones})
 assert.ok(usar('abrirSaco').ok)
 assert.ok(usar('verterTierra',{ml:340}).ok)
 assert.ok(usar('llenarAgua',{herramienta:'regadera',ml:4500}).ok)
 assert.ok(usar('verterAgua',{herramienta:'regadera',ml:55}).ok)
 assert.ok(!usar('verterAgua',{herramienta:'balde',ml:10}).ok)
 assert.ok(!usar('verterTierra',{ml:-10}).ok)
 assert.ok(!usar('verterTierra',{ml:3.141}).ok)
 const restaurado=crearCampana({almacen}).leer().vivero
 assert.equal(restaurado.sustrato,9660)
 assert.equal(restaurado.medio.suelos['vivero-0'].ml,340)
 assert.equal(restaurado.medio.agua.regadera,3945)
})
