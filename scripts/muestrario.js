import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1480,height:1160},offline:true})
 await p.goto(pathToFileURL('tests/estudio/tmp/Prueba.html').href+'#raices')
 await p.waitForFunction(()=>!!window.huertaQA)
 await p.addStyleTag({content:'#zona{width:670px!important;height:630px!important;flex:none!important}'})
 await p.waitForTimeout(380)
 await p.evaluate(async()=>{
  const {set,cultivos,vista,cargar}=huertaQA
  const div=document.createElement('div')
  div.id='hoja'
  div.innerHTML='<header style="background:#153e33;padding:0 43px;height:116px;display:flex;justify-content:space-between;color:#f9edc9"><b style="font:41px Georgia">Segunda Hoja</b><span style="font:bold 16px Arial;letter-spacing:3px;color:#fff8e2">ESTUDIO BOTÁNICO　/　PAPEL Y RAÍCES</span></header>'
  const rej=document.createElement('div')
  rej.style='display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#dfdecc'
  for(const [clave,serie,ang,elev,titulo,sub] of [['O003',0,.52,.13,'Caléndula','Temporada  ·  Frente'],['O003',0,1.26,.17,'Fuelle lateral','Papel  ·  Sello dentado'],['O003',0,3.69,.13,'Pliegue posterior','Dorso  ·  Lote y cultivo'],['X063',1,-.59,.17,'Cactus estrella','Selección  ·  Semillas'],['F010',0,1.08,.07,'Cebollín','Base de los tallos'],['F018',0,.52,-.08,'Puerro','Unión con las raíces']]){
   const e=cultivos.find(q=>q.clave===clave),raiz=clave.startsWith('F')
   await cargar(e,0)
   set(e.i,{modo:raiz?'ciclo':'sobre',corte:false,pose:7,variante:0,serie})
   vista.direccion(ang,elev)
   if(raiz)vista.enfocar([0,-.008,0],clave==='F018'?.137:.128)
   else {vista.cam.zoom=1.23;vista.cam.updateProjectionMatrix()}
   vista.dibujar()
   const zona=document.createElement('div')
   zona.style='background:radial-gradient(ellipse at 50% 50%,#fffdf5,#f1eedf);text-align:center'
   zona.innerHTML='<img style="display:block;width:100%" src="'+document.getElementById('cultivoR').toDataURL()+'"><div style="background:#fcfaf2;padding:21px 0 22px"><b style="font:29px Georgia;color:#153e33">'+titulo+'</b><div style="font:18px Arial;color:#577267;margin-top:7px">'+sub+'</div></div>'
   rej.append(zona)
  }
  div.append(rej)
  div.style='position:absolute;inset:0 0 auto 0;background:#f5f3e7;z-index:99999'
  document.body.append(div)
  await Promise.all([...div.querySelectorAll('img')].map(x=>x.decode()))
 })
 await p.locator('#hoja').screenshot({path:'Papel_y_raices.jpg',quality:96})
}finally{await b.close()}
