# Research: Laboratorio de química general y del agua

Decisiones que ya estaban tomadas en el código y se conservan. Revisadas el 29 de diciembre de 2026.

## 1. Una página sin compilar

**Decision**: HTML, CSS y JavaScript que el navegador abre tal cual, con las bibliotecas en `lib/`.

**Rationale**: abre con doble clic en el computador de un salón y se publica sin pasos intermedios.

**Alternatives considered**: un marco como React con un compilador. Cada cambio dependería de una
herramienta más, y una copia descargada no abriría con doble clic.

## 2. Un motor aparte de la página

**Decision**: las cuentas son funciones puras en `js/quimica.js`, `js/fisicoquimica.js` y `js/agua.js`. La
página solo las llama.

**Rationale**: se prueban miles de veces en segundos y sin navegador, y un mismo cálculo no queda escrito en
dos sitios.

**Alternatives considered**: llamar a PHREEQC. Es la referencia para comprobar, pero no corre en una página
sin servidor y no explica los pasos.

## 3. Cómo se prueba lo que cambia al azar

**Decision**: las pruebas usan una serie de números al azar que siempre es la misma. Cada módulo se recorre
con 400 combinaciones y con los extremos de sus controles.

**Rationale**: encuentra divisiones por cero y textos rotos que nadie escribiría a mano, y un fallo se puede
repetir.

**Alternatives considered**: solo los casos de ejemplo. Dejan sin probar casi todo lo que puede hacer un
estudiante.

## 4. Sin conexión, pero siempre al día

**Decision**: la copia guardada pide primero a la red y usa lo guardado solo si no hay conexión. Además cada
archivo se enlaza con una versión que sale de su contenido.

**Rationale**: quien tiene internet ve la última versión y quien no, la última que abrió. La versión evita
que el navegador mezcle archivos viejos con la página nueva.

**Alternatives considered**: usar primero lo guardado. Abre un poco más rápido, pero deja a los estudiantes
en una versión vieja sin que lo sepan.

## 5. El avance, en el navegador

**Decision**: el avance se guarda en el equipo de cada estudiante.

**Rationale**: no pide cuentas, no guarda datos personales en ninguna parte y no cuesta nada.

**Alternatives considered**: una base de datos en línea. Permitiría seguir en otro equipo, a cambio de
cuentas, tratamiento de datos personales y un servicio que mantener.

## 6. Probar en un navegador de verdad

**Decision**: `pruebas/navegador.test.js` abre todos los módulos con Playwright, sin pintar cada cuadro del
3D. Si Playwright no está, se salta.

**Rationale**: el enlace de un caso, la nota del simulacro y el ancho en un celular solo se ven en un
navegador. Sin pintar, la vuelta completa toma menos de un minuto.

**Alternatives considered**: revisarlo a mano antes de publicar. Con 55 módulos y cuatro pestañas, no se
hace completo ninguna vez.
