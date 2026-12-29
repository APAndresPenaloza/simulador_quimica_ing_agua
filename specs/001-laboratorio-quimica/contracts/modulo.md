# Contract: un módulo

Cada archivo de `js/modulos/` registra un tema con `QUIM.modulo({ … })`. La página arma sola los controles,
los resultados, las pestañas, el simulacro y el mapa del curso con estos campos. `pruebas/motor.test.js`
comprueba que se cumplan.

## Lo que se ve y se calcula

| Campo | Qué es | Obligatorio |
| --- | --- | --- |
| `id` | Minúsculas, números y guion. Es la dirección del módulo, así que no se cambia después de publicado | sí |
| `grupo`, `unidad`, `orden` | En qué parte del curso va. `grupo` es `general` o `agua`; `unidad`, de `U1` a `U6`; `comp: 1` lo deja fuera del programa | sí |
| `corto`, `titulo` | El nombre en el menú y en la página | sí |
| `idea`, `ojo` | Lo que debe quedar claro y el error más común | sí |
| `controles` | Las entradas: `id`, `et` (etiqueta), `un` (unidad), `min`, `max`, `paso`, `ini`; o `tipo` `lista`, `texto` o `si` | sí |
| `escenarios` | Casos de ejemplo: nombre y valores. Todos dentro del rango de sus controles | sí |
| `calcular(p)` | Recibe los valores y devuelve el resultado, sin tocar la página. Si no tienen sentido, lanza un error que diga en español qué cambiar | sí |
| `resultados(r, p)`, `modelo(r, p)`, `viendo(r, p)` | Las lecturas, las ecuaciones con los números puestos y qué se está viendo | sí |
| `revision(r, p)`, `grafica(r, p)`, `panel`, `escena` | Criterios que cumple o no, gráficas, botones propios y escena 3D | no |

## Lo que se estudia

| Campo | Qué es | Obligatorio |
| --- | --- | --- |
| `reto(z)` | Un problema con números al azar: `q`, `r`, `un`, `e` y la tolerancia. Con `niveles: 3`, uno por nivel | sí |
| `teoria`, `supuestos` | El fundamento por temas, y qué simplifica el modelo | sí |
| `resuelto` | Un problema resuelto por pasos | sí |
| `quiz` | Preguntas de opción múltiple: enunciado, opciones (la primera es la correcta; la página las baraja) y explicación | sí |
| `preguntas` | Preguntas de análisis con su respuesta | sí |
| `practica` | Una guía de laboratorio: objetivo, materiales, seguridad, pasos, registro y hoja de cálculo | no |
| `fuentes` | Claves de la bibliografía. Una que no exista hace fallar las pruebas | sí |

## Reglas

- El rango de un control llega hasta donde vale la ecuación.
- Un caso de `casos` compara un cálculo con un valor de fuera: `que`, `calc`, `ref`, `tol` y `fuente`.
  Repetir la misma fórmula no cuenta.
- Ningún texto que se ve puede quedar vacío, con `NaN` ni con `undefined`.
- Los límites de la norma se leen de `js/datos.js`; no se escriben en el módulo.
- Una guía de laboratorio se va a hacer de verdad: lleva los riesgos de cada reactivo y qué hacer con los
  residuos.
