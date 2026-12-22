# Laboratorio de química general y del agua

Simulador web interactivo en 3D para el curso Química General Aplicada del programa de Ingeniería del Agua y Desarrollo Sostenible (Institución Universitaria de Santa Marta). Cada módulo tiene controles, escena 3D, resultados, revisión frente a criterios o normas, ecuaciones con los números sustituidos, gráficas y retos con corrección.

**Abrir el simulador:** https://apandrespenaloza.github.io/simulador_quimica_ing_agua/

## Módulos

<!-- tabla -->
| Unidad | Módulo | Idea central |
|---|---|---|
| U1 | Átomos, isótopos e iones | Los protones deciden qué elemento es; los neutrones, el isótopo; los electrones, la carga y la química. |
| U1 | Energía y estados del agua | Evaporar agua gasta cinco veces el calor de llevarla de 0 a 100 °C: esa es la energía que mueve el ciclo hidrológico. |
| U2 | Moléculas, polaridad y puentes de hidrógeno | La forma de la molécula decide si es polar, y la polaridad decide qué se disuelve en el agua. |
| U3 | Fórmulas y nombres | Las cargas positivas y las negativas tienen que sumar cero: de ahí salen los subíndices. |
| U3 | Balancear reacciones | Los átomos no aparecen ni desaparecen: a cada lado de la flecha debe haber los mismos. |
| U4 | Reactivo límite y rendimiento | La reacción se detiene cuando se acaba uno de los reactivos, aunque del otro sobre bastante. |
| U5 | Preparar y diluir soluciones | La misma solución se puede decir en mol/L, en equivalentes, en mg/L o en porcentaje. |
| U6 | pH y titulación | Cerca de la equivalencia una sola gota cambia el pH varias unidades: ahí se lee el resultado. |
| U6 | Equilibrio y principio de Le Châtelier | El equilibrio responde a un cambio moviéndose en el sentido que lo compensa en parte. |
| Agua | Carbonatos y alcalinidad | El bicarbonato es el amortiguador natural del agua: gasta los ácidos antes de que cambien el pH. |
| Agua | Dureza, incrustación y ablandamiento | El calcio y el carbonato deciden si el agua tapa la tubería o se la come. |
| Agua | Coagulación y prueba de jarras | El coagulante junta las partículas, pero cobra su trabajo en alcalinidad. |
| Agua | Desinfección con cloro | No basta con que haya cloro: importa en qué forma está y cuánto tiempo toca el agua. |
| Agua | Oxígeno disuelto y DBO en un río | El punto más crítico no está donde cae el vertimiento, sino varios kilómetros aguas abajo. |
| Agua | Hierro y manganeso | El hierro del pozo sale disuelto y transparente; hay que oxidarlo para poder filtrarlo. |
| Agua | Calidad del agua e IRCA | Un análisis se lee completo: primero se revisa que cuadre y después se compara con la norma. |
| Agua | Mezclar dos aguas | Un pozo salobre se puede aprovechar si se mezcla con la cantidad justa de agua dulce. |
| Agua | Adsorción en carbón activado | Cada gramo de carbón retiene menos a medida que el agua queda más limpia: el último miligramo es el más caro. |
| U1 | El átomo hidrogenoide: orbitales, nodos y espectro | La ecuación de Schrödinger para un electrón y un núcleo da funciones de onda ψ<sub>nlm</sub>: su cuadrado es la densidad de probabilidad y sus números cuánticos fijan la energía, la forma y los nodos. |
| U1 | Propiedades periódicas y carga nuclear efectiva | Las tendencias de la tabla periódica salen de dos números: la carga nuclear efectiva Z<sub>ef</sub> que siente el electrón de valencia y el número cuántico principal de su capa. |
<!-- fin tabla -->

## Usarlo

Abre `index.html` con doble clic: no necesita instalación, servidor ni conexión.

Para publicarlo: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.

## De dónde salen los números

El motor (`js/quimica.js`) son funciones sin acceso a la página. La pestaña *Verificación* lo compara cada vez con valores publicados, cuentas a mano y PHREEQC. Para correr todas las pruebas: `node --test pruebas/motor.test.js`.

Es una herramienta de estudio. Los modelos son simplificados y no reemplazan un análisis de laboratorio ni un diseño de planta. Las curvas marcadas como ilustrativas muestran la forma del fenómeno, no un pronóstico. Las composiciones de agua de ejemplo no son mediciones.

## Archivos

| Archivo | Contenido |
|---|---|
| `js/proyecto.js` | Título, curso, autores |
| `js/datos.js` | Datos químicos y límites de la norma, con su fuente |
| `js/quimica.js` | Motor de cálculo |
| `js/verificacion.js` | Valores de referencia |
| `js/modulos/` | Un archivo por módulo |
| `js/escena3d.js`, `js/graficas.js`, `js/app.js` | Vista 3D, gráficas y página |
| `lib/` | Three.js y tipografías, con sus licencias |

## Autores

Andrés Mauricio Peñaloza Fernández. 2026-2. Institución Universitaria de Santa Marta (USM)
