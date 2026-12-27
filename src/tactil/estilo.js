// Este panel también se monta sin el menú principal en las pruebas de acceso.
export const estilo=`
body.modoTactil{--mt:max(8px,env(safe-area-inset-top));--mb:max(12px,env(safe-area-inset-bottom));--mi:max(12px,env(safe-area-inset-left));--md:max(12px,env(safe-area-inset-right));overscroll-behavior:none}
#mandosHoja{--d:clamp(54px,14vh,68px);--borde:1px solid #f7e4b478;--panel:linear-gradient(150deg,#204d41e8,#102f2ae6);position:fixed;inset:0;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;z-index:24;color:#fff4d9;font:600 clamp(11px,2.65vh,13px)/1.1 DMInvernadero,Arial,sans-serif}
#mandosHoja [hidden],#mandosHoja[hidden],body.con-rueda #mandosHoja,body.en-foto #mandosHoja,body:has(#herramientas:not([hidden])) #mandosHoja{display:none!important}
#mandosHoja button,#mandosHoja .palanca{box-sizing:border-box;pointer-events:auto;touch-action:none;border:var(--borde);color:inherit;display:flex;align-items:center;justify-content:center;gap:2px;padding:0;min-width:44px;min-height:44px;background:var(--panel);border-radius:50%;box-shadow:0 2px 7px #071f1838,inset 0 1px #fff1bf24;font:inherit;text-shadow:0 1px 2px #0c241c66}
#mandosHoja svg{width:21px;height:21px;flex-shrink:0;pointer-events:none}
#mandosHoja .palanca{position:absolute;left:calc(var(--mi) + 2.3vw);bottom:calc(var(--mb) + 4.4vh);width:clamp(88px,24vh,116px);aspect-ratio:1;background:#153a323d;box-shadow:inset 0 0 0 5px #fff5dd17,0 1px 4px #0b171733}
#mandosHoja .palanca:before{content:'';position:absolute;inset:9%;background:linear-gradient(90deg,transparent 48%,#ffefc999 48% 52%,transparent 52%),linear-gradient(transparent 48%,#ffefc999 48% 52%,transparent 52%);border-radius:100%;mask:radial-gradient(transparent 56%,black 57%)}
#mandosHoja .palanca i{position:absolute;inset:28%;background:radial-gradient(ellipse at 45% 30%,#fffce5bf,#ece1b67d);border:1px solid #fff7debd;border-radius:50%;box-shadow:0 2px 5px #0b29294d}
#mandosHoja [data-accion=KeyP]{position:absolute;right:var(--md);top:var(--mt)}
#mandosHoja .mano{position:absolute;right:calc(var(--md) + 1.6vw);bottom:calc(var(--mb) + 3vh);display:grid;grid-template-columns:var(--d) calc(var(--d) + 8px);gap:7px;justify-items:center;align-items:center}
#mandosHoja .mano button{flex-direction:column}
#mandosHoja .mano [data-accion=KeyE],#mandosHoja .mano:has([data-accion=KeyE][hidden]) [data-accion=arrastre]{top:0;grid-area:2/2;width:calc(var(--d) + 8px);aspect-ratio:1;color:#183d33;background:linear-gradient(#ffefbfef,#f0c880f2);border-color:#fff0ba;text-shadow:none;box-shadow:inset 0 0 0 3px #7f61222b,0 2px 9px #061d1b61}
#mandosHoja .mano [data-accion=KeyE] svg{width:24px;height:24px}
#mandosHoja [data-accion=arrastre]{grid-area:2/1;width:var(--d);aspect-ratio:1;position:relative;top:5px}
#mandosHoja [data-accion=opciones]{grid-area:1/2;justify-self:end;margin-right:3px}
#mandosHoja [data-accion=KeyQ]{grid-area:1/1;width:calc(var(--d) + 8px);min-height:46px;border-radius:20px;font-size:.93em}
#mandosHoja [data-accion=KeyQ] svg{width:17px;height:17px}
#mandosHoja .utiles{position:absolute;bottom:var(--mb);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px}
#mandosHoja [data-accion=utiles]{width:clamp(90px,15vw,123px);font-size:1.11em;border-radius:23px;flex-direction:column;gap:0;padding-bottom:5px;color:#ffe3a4}
#mandosHoja [data-accion=utiles] svg{width:25px;height:18px}
#mandosHoja .velo{position:absolute;inset:0;pointer-events:auto;touch-action:none;background:#07271e44}
#mandosHoja .acciones{position:absolute;right:calc(var(--md) + 1.6vw);bottom:calc(var(--mb) + 3vh);padding:7px;display:grid;grid-template-columns:repeat(2,minmax(100px,1fr));gap:4px;pointer-events:auto;touch-action:none;border:1px solid #e9c88b9e;background:#102f29;border-radius:21px;box-shadow:0 4px 18px #0b1a1670}
#mandosHoja .acciones button{border:none;border-radius:15px;background:#f9eedb0d;box-shadow:none;justify-content:flex-start;gap:8px;padding:0 10px;font-size:1.1em}
#mandosHoja .acciones svg{width:18px;color:#ffdc94}
#mandosHoja button.activo,#mandosHoja .mano [data-accion=KeyE].activo,#mandosHoja .palanca.activo i{background:#ffe5a6;color:#163e31;box-shadow:0 0 0 3px #f5dda54d}
#mandosHoja button.activo svg{color:inherit}
#mandosHoja .pulso{position:fixed;border-radius:50%;border:2px solid #fff9c3;box-shadow:0 0 4px #17382a;pointer-events:none;width:26px;height:26px;transform:translate(-50%,-50%)}
body.modoTactil #tablero{font-size:clamp(12px,calc(13px * var(--escala)),17px)}
body.modoTactil #tablero .columnaDia{top:var(--mt);left:var(--mi);gap:5px}
body.modoTactil #tablero .cinta{font:400 1em/1.15 var(--iv-texto);gap:6px;max-width:40vw}
body.modoTactil #tablero .cinta .tiempo,body.modoTactil #tablero .cinta .moneda{width:2.58em;height:2.58em}
body.modoTactil #tablero .cinta .hora,body.modoTactil #tablero .saldo span{font:400 1.55em/1 var(--iv-titulo)}
body.modoTactil #tablero .cinta small{font-size:.91em;max-width:100%}
body.modoTactil #tablero .tarea::before{display:none}
body.modoTactil #tablero .franja{display:contents}
body.modoTactil #tablero .franja::before{display:none}
body.modoTactil #tablero .saldo{top:var(--mt);right:calc(var(--md) + 51px)}
body.modoTactil #tablero .atajos{display:none}
body.modoTactil #tablero .tarea{padding:0;box-shadow:none;border:none;width:auto;background:transparent}
body.modoTactil #tablero .tarea .pendiente{background:linear-gradient(90deg,#122e2673,transparent);border:0;padding:6px 10px 6px 7px;border-radius:4px;min-height:40px;max-width:min(40vw,300px);gap:6px;text-align:left;font:600 clamp(11px,.91em,14px)/1.21 DMInvernadero,Arial,sans-serif;color:#ffe1a0}
body.modoTactil #tablero div.pendiente{box-sizing:border-box;display:flex;align-items:center}
body.modoTactil #tablero .pendiente .texto{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
body.modoTactil #tablero .pendiente .gema{position:static;margin:0;width:1.7em;height:1.7em}
body.modoTactil #tablero .pendiente .cuenta{font-size:.93em}
body.modoTactil:has(#accionesMoviles:not([hidden])) #tablero .meta{visibility:hidden}
body.modoTactil #tablero .meta{position:absolute;left:50%;transform:translateX(-50%);box-sizing:border-box;bottom:calc(var(--mb) + 51px);width:max-content;max-width:min(52vw,calc(100vw - 312px),580px);font:500 1em/1.27 DMInvernadero,Arial,sans-serif;padding:6px 11px;border:1px solid #dcc6904a;border-radius:13px;background:#11332bd9;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
body.modoTactil #tablero .fichaPlano{left:var(--mi);top:calc(var(--mt) + 48px);font-size:11px;max-width:45vw;box-sizing:border-box}
body.modoTactil #aviso{font:500 13px/1.27 DMInvernadero,Arial,sans-serif;top:var(--mt);left:50%;max-width:min(36vw,440px);padding:7px 11px;border-radius:12px;background:#13342eec}
body.modoTactil #tablero:has(.guia:not([hidden])){pointer-events:auto;background:#08231c70}
body.modoTactil #tablero .guia{pointer-events:auto;padding:12px 20px;width:min(94vw,690px);max-width:none;max-height:89vh;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;left:50%;transform:translate(-50%,-50%);font:14px/1.4 DMInvernadero,Arial,sans-serif}
body.modoTactil #tablero:has(.guia:not([hidden])){z-index:45}
body.modoTactil #tablero .guia button{position:sticky;top:0;float:right;min-height:44px;padding:0 14px;border-radius:24px;color:white;background:#194638;text-shadow:none}
body.modoTactil #tablero .guia .plano{position:static;transform:none;width:100%;max-width:none;max-height:none!important;font:13px/1.3 var(--iv-texto)!important;box-shadow:none;padding:1em 0 0;overflow-wrap:anywhere}
body.modoTactil #tablero .guia .plano canvas{height:auto;width:100%}
body.modoTactil:has(#tablero:not([hidden]) .guia:not([hidden])) #mandosHoja{display:none}
body.modoTactil #vozVecinal,body.modoTactil .cata-tel{top:calc(var(--mt) + 47px);right:var(--md);width:min(41vw,330px);max-height:calc(100vh - var(--mt) - var(--mb) - 180px);overflow:auto;overscroll-behavior:contain;pointer-events:auto;touch-action:pan-y;font-size:12px;scrollbar-width:thin}
body.modoTactil #vozVecinal.inverso{left:var(--mi);right:auto}
body.modoTactil #vozVecinal.pensar{pointer-events:none}
body.modoTactil #vozVecinal button,body.modoTactil .cata-tel [data-elige]{display:flex;align-items:center;color:#fff8db;background:#173e35f5;border:1px solid #f5d9a456;border-radius:13px;min-height:40px;font:600 12px/1.2 DMInvernadero,Arial,sans-serif;padding:5px 9px;text-align:left}
body.modoTactil .cata-tel footer{display:grid}
body.modoTactil .cata-tel header,body.modoTactil .cata-tel footer{padding:6px 10px}
body.modoTactil .cata-tel header i,body.modoTactil .cata-tel footer b{display:none}
body.modoTactil .cata-tel p{margin:6px 10px}
body.modoTactil.con-rueda :is(.cata-tel,#vozVecinal,#aviso),body.modoTactil:has(.acciones#accionesMoviles:not([hidden])) :is(.cata-tel,#vozVecinal),body.modoTactil:has(#vozVecinal.inverso:not([hidden])) #tablero .tarea{visibility:hidden}
@media(max-width:700px){
 body.modoTactil #aviso{top:calc(var(--mt) + 48px);max-width:85vw}
 body.modoTactil #tablero .meta{max-width:calc(100vw - 290px);font-size:12px}
 body.modoTactil #tablero .cinta{font-size:11px;padding:2px 0}
}
@media(max-width:515px){
 #mandosHoja{--d:52px}
 #mandosHoja .palanca{left:var(--mi);width:80px}
 #mandosHoja .mano{right:var(--md);gap:5px}
 #mandosHoja .utiles{bottom:var(--mb);gap:1px}
 #mandosHoja [data-accion=utiles]{width:78px}
 #mandosHoja .utiles:has([data-accion=menos]:not([hidden])){bottom:calc(var(--mb) + 119px)}
 body.modoTactil #tablero .meta{bottom:calc(var(--mb) + 126px);max-width:86vw}
 body.modoTactil:has(#mandosHoja [data-accion=menos]:not([hidden])) #tablero .meta{bottom:calc(var(--mb) + 170px)}
 body.modoTactil #tablero .saldo .moneda,body.modoTactil #tablero .saldo small{display:none}
 body.modoTactil #tablero .saldo{max-width:none;top:calc(var(--mt) + 6px)}
 body.modoTactil #tablero .cinta{max-width:44vw}
 body.modoTactil #tablero .pendiente{max-width:68vw!important}
 body.modoTactil #tablero .fichaPlano{max-width:90vw}
 body.modoTactil #vozVecinal,body.modoTactil .cata-tel{top:calc(var(--mt) + 98px);width:min(85vw,350px);max-height:35vh}
 body.modoTactil #aviso{top:calc(var(--mt) + 100px)}
}
@media(max-width:355px){
 #mandosHoja .utiles{bottom:calc(var(--mb) + 119px)}
 body.modoTactil #tablero .meta{bottom:calc(var(--mb) + 170px)}
}
`
