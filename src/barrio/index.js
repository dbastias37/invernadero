import * as J from './jornada.js'
import {porId,rasgos} from './catalogo.js'
import {estilo} from './estilo.js'
import {navegar,contenido,popup,cantidadInicial,emocion,boton} from './vista.js'
import {vecino} from './retratos.js'
import {frase} from './voces.js'
import {instalarVisitante} from './visitante.js'

export function instalarBarrio(entorno){
  const {scene,objects,ctrl,canvas,ocupado}=entorno
  const visita=instalarVisitante(scene,objects,ctrl)
  let s,panel,modal,revision,anterior,globo
  const v={tab:'Mostrador',sinGuardar:false,pagina:0}
  function guardar(){
    const ahora=JSON.stringify(s)
    if(ahora===anterior)return
    const resultado=entorno.vivero.guardarMostrador(s,revision)
    if(resultado.conflicto){
      cargar()
      ir('Mostrador')
      avisar('La tienda cambió en otra pestaña. Revisa la visita antes de repetir la acción.',true)
      return
    }
    v.sinGuardar=!resultado.persistir
    revision=resultado.revision
    anterior=ahora
  }
  function cargar(){
    const datos=entorno.vivero.leerMostrador()
    s=datos.barrio
    revision=datos.revision
    anterior=null
  }
  function cerrar(){
    if(!panel)return
    globo.hidden=true
    panel.remove();panel=null;modal=null
    ctrl.suspender(false)
    canvas.focus()
  }
  function pintar(arriba=true){
    if(!panel)return
    const top=panel.scrollTop
    guardar()
    panel.innerHTML=navegar(s,v)+'<main class="contenedor">'+contenido(s,v)+'</main><dialog aria-label="Ficha de la planta"></dialog>'
    modal=panel.querySelector('dialog')
    panel.scrollTop=arriba?0:top
  }
  function ir(tab){
    Object.assign(v,{tab,pagina:0,filtro:'libre',grupo:'',buscar:'',encargo:null,aviso:'',error:false})
  }
  function avisar(texto,error=false){
    v.aviso=texto;v.error=error
  }
  function click(evento){
    const b=evento.target.closest('button[data-accion]')
    if(!b||b.disabled)return
    const [accion,id,valor]=b.dataset.accion.split(':')
    const uid=Number(id)
    if(accion==='salir'){cerrar();return}
    if(accion==='cerrar'){modal.close();return}
    if(accion==='precio'||accion==='ficha'){
      modal.innerHTML=popup(s,id,accion,cantidadInicial(s,v,id))
      modal.showModal()
      return
    }
    if(accion==='despedir'){
      modal.innerHTML='<div class="apilado"><h2>¿Dejar pasar esta venta?</h2><p>La visita terminará sin cobro. También puedes volver al pedido y agendar un retiro para mañana si quedan cupos.</p>'+boton('salida','Despedirse','principal')+boton('cerrar','Seguir atendiendo')+'</div>'
      modal.showModal()
      return
    }
    avisar('')
    switch(accion){
      case 'ir':ir(id);break
      case 'vivero':cerrar();entorno.vivero.abrir();return
      case 'sugerencias':case 'pedido':
        ir('Proveedor');v.filtro='pedido';v.encargo=id==null?null:uid;break
      case 'nuevas':case 'nivel':
        ir('Proveedor');v.filtro='n'+(uid||J.etapa(s).nivel);break
      case 'pag':v.pagina=uid;break
      case 'etiqueta':J.etiquetar(s);break
      case 'continuar':J.continuar(s);v.pagina=0;break
      case 'ofrecer':J.ofrecer(s,id);break
      case 'detalle':J.pedirAyuda(s);break
      case 'repetir':s.respuesta=null;break
      case 'anotar':J.anotar(s);break
      case 'salida':J.despedir(s);break
      case 'comprar':{
        const n=Number(modal.querySelector('#cantidad').value)
        if(!J.comprar(s,id,n))return
        ir('Cultivo')
        s.cultivos.unshift(s.cultivos.pop())
        avisar('Compra confirmada · '+n+' × '+porId[id].nombre+' · −'+J.clp(n*porId[id].costo))
        break
      }
      case 'guardar':case 'restaurar':{
        const campo=modal.querySelector('#monto')
        if(accion==='guardar'&&!campo.reportValidity())return
        J.cambiarPrecio(s,id,accion==='restaurar'?porId[id].precio:Number(campo.value))
        avisar('Nuevo precio de '+porId[id].nombre+' · '+J.clp(J.precio(s,porId[id])))
        break
      }
      case 'medir':case 'cuidar':{
        const l=s.cultivos.find(l=>l.uid===uid)
        const t=J.tarea(l)
        const resultado=J.cuidar(s,uid,accion==='medir'?Number(panel.querySelector('#h'+uid).value):valor)
        if(!resultado)return
        const {acierto,listo,id:especie,n,salud}=resultado
        const razon=acierto?'Cuidado correcto. ':t.respuesta?'Necesitaba '+rasgos[t.respuesta].nombre.toLowerCase()+'. ':'La humedad quedó fuera del rango. '
        avisar(razon+n+' × '+porId[especie].nombre+' · Salud '+salud+' %'+
          (listo?' · En vitrina &nbsp; '+boton('ir:Mostrador','Volver a atender','texto'):''),!acierto)
        break
      }
      case 'recuperar':if(J.recuperar(s,uid))avisar('Lote recuperado. Volvió a la vitrina con 100 % de salud.');break
      case 'ayuda':if(J.ayuda(s))avisar('Trasplante terminado. Recibiste $10.000 para reponer plantas.');break
      default:return
    }
    pintar()
  }
  function abrir(){
    if(panel||ocupado()||ctrl.turning||ctrl.moving?.kind==='large')return
    ctrl.suspender(true)
    if(document.pointerLockElement)document.exitPointerLock()
    panel=document.createElement('section')
    panel.id='barrio'
    panel.setAttribute('aria-label','Mostrador de Segunda Hoja')
    panel.setAttribute('role','dialog')
    panel.tabIndex=-1
    document.body.append(panel)
    cargar();avisar('')
    panel.addEventListener('click',click)
    panel.addEventListener('change',e=>{
      const el=e.target
      if(el.id==='cantidad'){
        const p=porId[el.dataset.id],total=Number(el.value)*p.costo
        const comprar=modal.querySelector('button[data-accion^="comprar:"]')
        comprar.textContent='Comprar por '+J.clp(total)
        comprar.disabled=s.saldo<total
        modal.querySelector('#saldoCompra').textContent=comprar.disabled?'Saldo insuficiente para esta compra.':'Saldo después de la compra · '+J.clp(s.saldo-total)
      }else if(['filtro','grupo'].includes(el.id)){
        v[el.id]=el.value;v.pagina=0
        if(el.id==='filtro')v.encargo=null
        pintar(false)
      }
    })
    panel.addEventListener('input',e=>{
      const el=e.target
      if(el.type==='range')el.nextElementSibling.textContent=el.value+' %'
      if(el.id==='buscar'){
        const i=el.selectionStart
        v.buscar=el.value;v.pagina=0
        pintar(false)
        const input=panel.querySelector('#buscar')
        input.focus({preventScroll:true});input.setSelectionRange(i,i)
      }
    })
    pintar();panel.focus()
  }
  window.addEventListener('keydown',e=>{
    if(panel){
      e.stopImmediatePropagation()
      if(e.repeat)return
      if(e.code==='KeyN'&&!modal.open&&!e.target.matches('input,select,textarea')){
        cerrar();entorno.vivero.abrir();return
      }
      if(e.code==='Escape'){
        e.preventDefault()
        if(modal.open)modal.close()
        else cerrar()
      }else if(e.code==='KeyM'&&!e.target.matches('input,select,textarea')&&!modal.open)cerrar()
      return
    }
    if(!ocupado()&&e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();e.stopImmediatePropagation();abrir()
    }
  },true)
  function montar(){
    const st=document.createElement('style')
    st.textContent=estilo
    document.head.append(st)
    const boton=document.createElement('button')
    boton.id='abrirBarrio';boton.textContent='M · Mostrador'
    boton.style.cssText='position:absolute;right:18px;top:176px;background:#ffdf9a;color:#183d30'
    boton.onclick=abrir
    document.getElementById('practica').append(boton)
    new MutationObserver(()=>{boton.hidden=ocupado();globo.hidden=true}).observe(document.getElementById('abrirMeson'),{attributeFilter:['hidden']})
    globo=document.createElement('aside')
    globo.hidden=true
    globo.style.cssText='position:absolute;top:8%;left:50%;transform:translateX(-50%);padding:14px 18px;background:#fff9e6;color:#153f35;border-radius:16px 16px 16px 2px;font:17px Georgia,serif;max-width:min(90%,440px);line-height:1.4;box-shadow:0 4px 18px #16362844'
    document.getElementById('practica').append(globo)
    if(document.body.hasAttribute('data-mostrador'))abrir()
  }
  function animar(delta){
    if(!s)return
    const q=s.actual
    const cerca=visita(s.fin?null:q.npc,emocion(s),delta)
    if(globo.hidden!==!cerca)globo.hidden=!cerca
    if(cerca){
      const linea=q.retiro||s.respuesta?q.inicio:frase('gancho',{},q.npc+s.dia)
      const texto=vecino(q.npc).nombre+' · «'+linea+'»  (M)'
      if(globo.textContent!==texto)globo.textContent=texto
    }
  }
  return {montar,get abierto(){return !!panel},animar}
}
