export const estilo=`
#barrio {--pino:#153f35;--hoja:#266147;--vino:#994728;--miel:#ffe2a2;--salvia:#dce8d6;--papel:#f8f6ee;--linea:#d8d9ca;position:fixed;inset:0;z-index:110;background:var(--papel);color:var(--pino);font:15px/1.4 Arial,sans-serif;overflow:auto;overscroll-behavior:contain;color-scheme:light}
#barrio * {box-sizing:border-box}
#barrio :is(h1,h2,h3,h4,p,figure,blockquote){margin:0}
#barrio :is(button,select,input){font:inherit;color:inherit;border-radius:8px;padding:9px 13px;background:#fffdf7;border:1px solid #c7cfc2;min-width:0}
#barrio :is(button,select){cursor:pointer}
#barrio button{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:14px;font-weight:600;line-height:1.25}
#barrio button:disabled{opacity:.46;cursor:default}
#barrio :is(button,select):hover:not(:disabled){background:#e4edda;color:var(--pino);border-color:#9ab294}
#barrio :focus-visible {outline:3px solid #c98246;outline-offset:2px}
#barrio button.principal{color:#fffdf0;background:var(--hoja);border-color:transparent}
#barrio button.principal:hover{background:#133e31;color:white}
#barrio button.texto{background:transparent;border-color:transparent;padding:6px 4px;text-decoration:underline;text-underline-offset:4px}
#barrio .icono{width:19px;height:19px;flex-shrink:0;vertical-align:middle}
#barrio .flex{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#barrio .repartir{justify-content:space-between}
#barrio .contenedor{width:min(1190px,94vw);margin:auto}
#barrio .barra{background:var(--pino);color:#faf3da}
#barrio .barra .contenedor{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:72px}
#barrio .marca{font:italic 26px Georgia,serif;display:flex;align-items:center;gap:9px;white-space:nowrap;letter-spacing:-.9px}
#barrio nav{display:flex;gap:3px;padding:5px 0}
#barrio .barra button{background:transparent;border-color:transparent;color:#e3ebda;padding:12px 13px}
#barrio .barra .salir{border-color:#ffffff4d}
#barrio .barra button[aria-current=page]{color:#173b30;background:var(--miel)}
#barrio .barra button:hover{color:#fff9ec;background:#346153;border-color:transparent}
#barrio .estado{font-size:14px;display:flex;align-items:center;gap:22px;min-height:63px;flex-wrap:wrap}
#barrio .estado>span{display:flex;gap:8px;align-items:center}
#barrio .estado .dinero{font-weight:bold;font-size:17px}
#barrio .estado .xp{margin-left:auto}
#barrio .medidor{background:#d6ddcd;height:6px;width:86px;border-radius:20px;display:inline-block;overflow:hidden}
#barrio .medidor i{display:block;background:#579366;height:100%}
#barrio main{padding-bottom:42px}
#barrio h1,#barrio h2,#barrio h3{font-family:Georgia,serif;font-weight:normal;letter-spacing:-.45px;line-height:1.15}
#barrio h1{font-size:32px}
#barrio h2{font-size:26px}
#barrio h3{font-size:21px}
#barrio .sutil,#barrio small{color:#52665c;font:14px/1.4 Arial,sans-serif}
#barrio .rotulo{display:block;font:bold 11px/1.5 Arial,sans-serif;letter-spacing:1.55px;text-transform:uppercase;color:var(--vino)}
#barrio .dialogo{display:grid;grid-template-columns:210px 1fr;align-items:stretch;overflow:hidden;background:#f5ebd6;border:1px solid #e1d5bb;border-radius:24px 24px 24px 5px}
#barrio .persona{background:#e5cfad;min-height:210px;position:relative;overflow:hidden}
#barrio .persona svg{position:absolute;height:100%;width:100%;inset:0}
#barrio .habla{display:grid;gap:10px;align-content:center;padding:21px 28px}
#barrio .habla blockquote{font:clamp(20px,1.86vw,26px)/1.25 Georgia,serif;text-wrap:pretty}
#barrio .habla .nombre{font-size:16px;letter-spacing:.1px}
#barrio .habla .datos{gap:14px;font-weight:bold;font-size:14px}
#barrio .datos span{display:inline-flex;align-items:center;gap:6px}
#barrio .datos .icono{color:#986035}
#barrio .opciones{gap:8px}
#barrio .opciones button:not(.principal):not(.texto){background:#fffdf68f;border-color:#cfc6af}
#barrio .opciones button:hover:not(.principal){background:#fffdf6}
#barrio .entrada{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin:22px 0 15px}
#barrio .entrada p{margin-top:5px}
#barrio .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
#barrio .tarjeta,#barrio .hoja{background:#fffef9;border:1px solid var(--linea);border-radius:16px;overflow:hidden}
#barrio .tarjeta{display:flex;align-items:stretch;min-height:162px}
#barrio .foto{display:block;object-fit:cover;border-radius:9px;width:65px;height:65px;background:#e4ddc8}
#barrio .tarjeta .botanica{width:35%;flex:none;position:relative;background:#e4ddc8;overflow:hidden}
#barrio .botanica img{position:absolute;width:100%;height:100%;object-fit:contain;inset:0}
#barrio .botanica img.atlas{object-fit:cover}
#barrio .existencias{position:absolute;bottom:8px;left:8px;background:#fffef5f0;color:#214836;font:bold 12px Arial;border-radius:6px;padding:5px 8px;box-shadow:0 1px 3px #273e2717}
#barrio .info{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;padding:14px;gap:6px}
#barrio .info strong{font-size:17px;line-height:1.16}
#barrio .info small{font-size:13px;line-height:1.32}
#barrio .info .pie{display:flex;gap:6px;justify-content:space-between;align-items:center;width:100%;margin-top:auto;padding-top:6px}
#barrio .info .pie button{padding:8px 11px}
#barrio .info .pie .valor{font-weight:bold;border:0;background:none;padding:5px 0;white-space:nowrap}
#barrio .valor .icono{width:15px;height:15px}
#barrio .hoja{padding:21px 23px}
#barrio .dos{display:grid;grid-template-columns:1.1fr 1fr;align-items:start;gap:18px}
#barrio .apilado{display:grid;gap:14px}
#barrio .lista{display:flex;align-items:center;gap:14px;padding:13px 0;border-bottom:1px solid #e5e6d8}
#barrio .lista:last-child{border:0;padding-bottom:0}
#barrio .lista b,#barrio .lista small{display:block}
#barrio .numero{color:#8b5036;text-align:center;font:italic 25px Georgia;width:1.3em}
#barrio .crece{flex:1;min-width:0}
#barrio .aviso{padding:13px 18px;border-radius:10px;background:#e3edd8;margin-top:12px}
#barrio .aviso.aviso-malo{background:#f8dfcc;color:#7d351f}
#barrio .oscura{color:#f4f7db;background:#215140;border-color:#24493b}
#barrio .oscura :is(small,.rotulo){color:#fce6af}
#barrio .historico{gap:7px;display:grid;margin-top:12px}
#barrio .historico p{display:flex;justify-content:space-between;gap:12px}
#barrio .historico p span{color:#556b59}
#barrio .paginador{display:flex;justify-content:center;align-items:center;gap:18px;margin:18px 0}
#barrio .cinta{display:flex;gap:18px;align-items:center;background:#e3ecd9;border-radius:14px;padding:14px 18px;margin:12px 0 16px}
#barrio .cinta .foto{height:56px;width:56px;overflow:hidden;border-radius:50%}
#barrio .formulario{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px}
#barrio .formulario input{flex:1;min-width:145px}
#barrio .detalle{display:flex;align-items:center;gap:19px}
#barrio .detalle .foto{width:120px;height:120px}
#barrio .bloqueado .botanica{filter:saturate(.36)}
#barrio .detalle h2{margin:4px 0}
#barrio .detalle p{margin-top:6px}
#barrio .hecho{background:#f1eddc}
#barrio .pista{border-radius:5px;background:var(--miel);padding:4px 8px;font:600 13px Arial}
#barrio dialog{color:var(--pino);border:1px solid var(--linea);border-radius:18px;width:min(92vw,530px);padding:24px;background:#fffdf5;max-height:94vh}
#barrio dialog::backdrop{background:#08231cd1}
#barrio dialog .rotulo{margin-bottom:5px}
#barrio dialog input{width:100%}
#barrio input[type=range]{accent-color:var(--hoja);flex:1;min-width:120px}
#barrio .pieNota{margin-top:20px;padding-top:14px;border-top:1px solid var(--linea);font-size:13px;color:#617365}
@media(max-width:1090px){
 #barrio .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #barrio .barra button{padding:10px 9px}
 #barrio .barra .marca{font-size:22px}
 #barrio .barra .salir span{display:none}
 #barrio .dialogo{grid-template-columns:190px 1fr}
}
@media(max-width:900px){
 #barrio .barra .contenedor{flex-wrap:wrap;gap:1px;padding:10px 0 5px}
 #barrio nav{order:3;width:100%;justify-content:space-between}
 #barrio .estado{gap:10px 17px;min-height:54px;padding:9px 0}
 #barrio .estado .medidor{display:none}
 #barrio .dos{grid-template-columns:1fr}
 #barrio .tarjeta .botanica{width:32%}
 #barrio .persona{min-height:185px}
 #barrio .persona svg{height:auto;aspect-ratio:1;top:50%;transform:translateY(-50%)}
 #barrio .habla{padding:18px}
}
@media(max-width:690px){
 #barrio .grid{grid-template-columns:1fr;gap:10px}
 #barrio .tarjeta{min-height:128px}
 #barrio nav{gap:0}
 #barrio .barra nav button{flex-direction:column;font-size:12px;padding:8px 4px;flex:1}
 #barrio .barra nav button .icono{height:17px;width:17px}
 #barrio .dialogo{display:block;position:relative;border-radius:16px}
 #barrio .dialogo .persona{position:absolute;top:11px;left:12px;border-radius:50%;height:67px;width:67px;min-height:0}
 #barrio .habla{display:block;padding:14px}
 #barrio .habla .quien{min-height:60px;justify-content:center;padding-left:76px;align-items:flex-start;gap:4px;flex-direction:column}
 #barrio .habla>*+*{margin-top:10px}
 #barrio .habla .datos{gap:8px 14px;font-size:13px}
 #barrio .estado{gap:7px 12px;font-size:13px;justify-content:space-between}
 #barrio .estado .dinero{font-size:14px}
 #barrio .estado .xp{margin-left:0;order:3}
 #barrio .estado .extra{display:none}
 #barrio .opciones{gap:5px 9px}
 #barrio button{font-size:13px;padding:9px}
 #barrio .entrada{margin:15px 0 11px;gap:10px}
 #barrio .entrada h1{font-size:28px}
 #barrio h2{font-size:23px}
 #barrio .info{padding:12px}
 #barrio .hoja{padding:15px}
 #barrio .detalle{gap:12px}
 #barrio .detalle .foto{width:88px;height:88px}
 #barrio .lista{gap:8px;flex-wrap:wrap}
 #barrio .lista .foto{width:48px;height:48px}
 #barrio .lista b{font-size:14px}
 #barrio .lista small{font-size:13px}
 #barrio .cinta{gap:10px;flex-wrap:wrap;padding:12px}
 #barrio .cinta .foto{display:none}
 #barrio .formulario select{max-width:100%}
 #barrio .formulario select,#barrio .formulario input{font-size:14px;flex-grow:1}
 #barrio dialog{padding:17px}
}
@media(max-width:395px){
 #barrio .estado .xp{width:100%}
 #barrio .barra nav button{font-size:11px;padding-inline:2px}
 #barrio .flex{gap:7px}
}
`
