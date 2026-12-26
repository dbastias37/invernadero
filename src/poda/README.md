# Poda 2.0

Equipa las tijeras, pulsa E junto a una planta y elige **Ramas**. El punto dorado corresponde al eje principal. Los demás seleccionan ramas laterales y rebrotes. La línea discontinua sigue la sección que se va a quitar. Las flechas permiten cambiar de rama cuando la copa es densa. Elige la altura y confirma con E o con el botón de corte.

| Intervención | Carga | Respuesta |
| --- | ---: | --- |
| Corte apical alto | 21 | Conserva más altura y despierta las yemas inferiores |
| Rebaje apical bajo | 30 | Deja una guía más corta |
| Despunte lateral alto | 12 | Favorece la ramificación cerca de la punta |
| Rebaje lateral bajo | 17 | Acorta el lado elegido |
| Raleo | 24 | Retira una rama desde la unión y deja espacio libre |
| Tramo colgante | 14 | Mantiene el sistema de guías y su ritmo de crecimiento |
| Hoja sana | 2,5 a 26 | El coste aumenta al quedar menos hojas |
| Saneamiento | 0 | Mantiene el tratamiento del carro y el rescate vecinal |

Los brotes de segunda y tercera generación cuestan el 80 % de la intervención lateral. Una rama retirada deja restos para compost. La lista de nudos se valida contra el ejemplar actual en la campaña. El guardado conserva el nudo, la edad al cortar, la respuesta y el tiempo biológico de cada corte. Las partidas anteriores pueden seguir sin esos campos.

## Modelo de crecimiento

La [Royal Horticultural Society](https://www.rhs.org.uk/advice/understanding-plants/how-plants-grow) describe el efecto de la dominancia apical. [Iowa State University](https://store.extension.iastate.edu/Product/Pruning-Ornamental-Shrubs-PDF) distingue el despunte del raleo. El juego simplifica esos principios. Los valores de tiempo, vigor, activación de yemas y carga se eligieron para la campaña y varían respecto de una planta real.

- Un día equivale a 2.880 segundos del vivero. Sólo el tiempo favorable según el riego, la luz, las plagas y los cuidados permite recuperarse. Los relojes de crecimiento de la copa y de madurez funcionan por separado.
- La carga C se limita a 100. Cada día favorable resta 38 puntos. Con sat(x) = min(1, max(0, x)), la proporción de estrés es S = sat((C − 32) / 68).
- El ritmo de rebrote es 1 − 0,78 S. Mientras hay formación, el ritmo del ciclo de la planta se reduce además en 0,19 sat(C / 45). El ápice retirado queda truncado en el nudo. El crecimiento lateral se distribuye entre los ejes conservados.
- El objetivo de ensanche suma 17, 6,5 o 4,2 puntos porcentuales por corte apical, lateral o raleo, multiplicados por (1 − S). La copa gana hasta 21 puntos por día biológico y el máximo acumulado es 34 %.
- Un despunte despierta dos yemas. Desde el 65 % de estrés indicado al cortar, sólo una consigue desarrollarse. Su lado queda guardado. El raleo no despierta yemas en el lugar retirado.
- La primera ronda dura entre 1 y 1,48 días biológicos según el perfil. Cada nivel añade el 6 % de la duración base. La curva de crecimiento es 3u² − 2u³ para una fracción de tiempo u entre 0 y 1. Un brote vuelve a admitir cortes tras un día biológico como mínimo y un avance de al menos el 78 %.
- Se admiten 56 especies con ejes definidos. El límite por planta es de 14 despuntes con rebrote y tres generaciones nuevas. Al llegar al límite quedan disponibles los raleos laterales y la poda de hojas. Las rosetas, palmeras y demás especies sin perfil conservan sus cuidados específicos.

## Rendimiento y pruebas

La función avanzarPoda integra los tramos lineales de los dos factores de vigor en tiempo constante por planta. El cálculo tampoco depende del número de cortes ni de los segundos transcurridos. Una planta sin carga ni rebrote pendiente sale de inmediato. Los nudos interactivos sólo se preparan al abrir el visor. Los brotes se incorporan a la malla de cada especie y siguen sus niveles de detalle. El vivero agrupa el avance en 20 intervalos por día biológico y usa la cola de una maceta por cuadro para el crecimiento diferido. Un corte se refleja de inmediato.

| Comando | Comprobación |
| --- | --- |
| `node --test tests/poda/formacion.test.js` | Nudos, raleos, recuperación, límites y geometría de los 56 perfiles |
| `node build.js --test && node tests/poda/navegador.js` | Campaña, tijeras, guardado, recarga y controles de escritorio y móvil en Chromium |
| `node scripts/medir-poda.js` | Geometría de la albahaca y coste de avanzar lotes de 100 plantas sin dibujarlas |
| `node scripts/estudio-poda.js` | Genera el estudio 3D autónomo en `dist/Invernadero_Poda_2.0.html` |

En el estudio, ambos ejemplares usan la misma semilla visual, edad inicial y condiciones favorables. Los ejemplos reproducen cortes válidos de la especie seleccionada con el motor del vivero. La medición se hace antes de ajustar la escala de visualización y excluye la maceta. En **Poda libre**, retroceder y cortar sustituye los cortes posteriores.
