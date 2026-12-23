# Procedencia técnica de Segunda Hoja

## Q-Express

Revisión consultada en modo de lectura [eae83e8e8151b4e5b3261be614f35866dfe047c9](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9). Adaptación para este repositorio privado a solicitud de sus creadores. La consulta de `LICENSE` en la raíz de esa revisión devolvió 404. Se conserva la procedencia y no se atribuye una licencia pública a ese material. Verificar permisos de distribución antes de una publicación pública.

| Ruta original dentro de esa revisión | Uso aquí |
| --- | --- |
| `dist/qbits/frame-clock.js` | `src/qx/reloj.js` conserva el limitador de presentación y los 60 pasos por segundo. Exportaciones ESM, sin la clave de preferencias |
| `dist/js/movimiento.js` | `src/physics.js` y `src/interact.js` adaptan la marcha normalizada, oscilación por distancia, contacto de la cápsula, cámara y barrido de hojas. Nivel plano y colisión analítica en vez de cargar un mundo de cuerpos rígidos |
| `dist/js/accion.js` | `src/interact.js` adapta el puntaje por proyección, distancia y separación angular. Añade prueba contra malla, visibilidad, altura y espacio libre por balda |
| `tools/npc22/forma.js` | `src/qx/forma.js` contiene las utilidades de forma, color de vértices y empaquetado para la mano |
| `tools/npc22/molde20.js` | `src/qx/molde20.js` conserva el molde continuo de palma y falanges y su deformación |
| `tools/npc22/poses20.js` | `src/qx/poses20.js` conserva el banco de poses. El ensamblado usa los agarres de esquina y de mango |
| `tools/npc22/manosEstudio.js` y `guantes.js` | `src/qx/manos.js` extrae el rig, puño y manga, retira la insignia anterior y adapta los colores. `src/grip.js` define los apoyos, el cierre articulado del índice sobre el gatillo, el soporte a dos manos, los contactos con muebles y la cámara de examen |
| `tools/npc22/{persona,perfiles,cara,cabello,calzado,carga,cortes,detalles,gestos,prendas,uniforme,vestuario,gorra}.js` | Generador de vecinos en `src/qx/`, con peinados, expresiones y vestuario civil y de trabajo. Se adaptaron la escala, la marcha, el delantal sin insignias y el agarre de la maceta |
| `dist/js/apariencia.js` | Referencia para el vestuario, los gestos, el selector de jardinero o jardinera y la personalización de manos en `src/personas/` |
| `dist/index.html`, `dist/js/render.js`, `dist/js/mano06.js`, `pruebas/agarre-tienda.cjs` | Referencias de arquitectura y de pruebas. El escenario original verifica la firma del mapa antes de aplicar iluminación precalculada. Las mallas nuevas de la florería carecen de ese mapa. Toda la luz y las sombras se calculan para este edificio |

La vereda, fachada, lettering de canal, vidrieras, salón, invernadero, barrio, objetos, materiales, cielo y luces se construyen aquí a partir de geometría y texturas procedurales. El nivel lee `Invernadero_Nivel.json`. La puesta de prueba selecciona los muebles no opcionales y reparte la repisa frontal en cuatro tramos con una junta de 12 mm. Los artículos de prueba se definen en `src/objects.js`. No se transfirieron campañas, clientes especiales, logos, audios, servicios de red ni partidas de Q-Express.

## Interfaz y música de Segunda Hoja

El menú, el movimiento entre escenas y los ajustes toman como referencia la navegación de Q-Express en su portada, carga y pausa. El letrero verde con relieves florales se creó para esta florería a partir de las referencias visuales de sus creadores. La escena del fondo usa la misma fachada, vitrina y peatones que la partida. La furgoneta se dibuja en SVG. Las composiciones «Lunes, 9:03» y «Dos hojas de verdad», el ambiente y los gestos sonoros se sintetizan con Web Audio.

Las tres caras del rótulo incluyen subconjuntos de Cormorant Garamond, Bodoni Moda y Caveat. Los avisos de autor y la licencia SIL Open Font License se conservan en [letras.json](src/fachada/letras.json). Las caras visibles y las letras en relieve usan los mismos contornos.

## Dependencias

- Three.js 0.175.0, licencia MIT. El HTML incluye el aviso completo de Three.js. El motor gestiona WebGL 2 y la construcción y unión de mallas.
- esbuild 0.25.4, licencia MIT. Solo se usa para compilar.
- Playwright 1.55.1, Apache-2.0. Solo se usa para validar el navegador y obtener capturas.

Las versiones exactas quedan fijadas en `package-lock.json`. El HTML jugable funciona por sí solo y no descarga recursos.

## Reparto de Q-Express en Invernadero

Adaptación de [Q-Express, revisión 3b76ab8](https://github.com/dbastias37/q-express/tree/3b76ab872e14c73f30966d4eddc89c32fa42a93d) a petición de sus creadores. Se conserva la procedencia del material, sin atribuirle otra licencia.

- El camión parte de las dimensiones, piezas, paleta y bisagras de `dist/js/servicios.js` y `dist/js/geometria.js`. La adaptación incorpora acceso trasero de personal con estribos, pulsador de las puertas de carga, rodillos y ruedas móviles.
- `dist/js/equipo.js` define los tres formatos, la colocación de la guía, el sello y la cinta. Los cuatro recortes de `assets/reparto/` proceden de las regiones logo, simbolo, cinta y logo_tinta de `dist/marca/atlas.png`. El cartón conserva el algoritmo, la semilla y la escala UV del kraft de `dist/marca/materiales.js`.
- El uniforme incorpora el bordado de `tools/npc22/uniforme.js`. El personaje usa el ciclo de marcha de los vecinos, con anclajes propios para carga, descarga, estribos y accionamiento de puertas.
