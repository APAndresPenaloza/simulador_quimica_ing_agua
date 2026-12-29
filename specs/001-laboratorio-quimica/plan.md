# Implementation Plan: Laboratorio de química general y del agua

**Branch**: `001-laboratorio-quimica` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

El laboratorio es una página que calcula todo en el navegador. El motor químico son funciones puras; cada
tema es un archivo que declara sus controles, sus cuentas, su teoría y su escena, y la página lo arma. Este
plan describe cómo está hecho y agrega lo que faltaba para vigilarlo: una prueba por requisito, incluidas
las que necesitan un navegador.

## Technical Context

**Language/Version**: JavaScript, HTML y CSS sin compilar. Node.js 22 o superior, solo para las pruebas

**Primary Dependencies**: Three.js r147, incluida en `lib/`. Ninguna que instalar

**Storage**: el almacenamiento del navegador de cada estudiante. No hay servidor

**Testing**: `node --test`. Las pruebas de navegador usan Playwright si está instalado; si no, se saltan

**Target Platform**: navegadores actuales, en computador y celular; con 3D o sin él

**Project Type**: sitio web estático, publicado con GitHub Pages

**Performance Goals**: al mover un control, el resultado cambia sin espera. Medido en Node.js, el módulo más
lento (aireación) tarda 0,2 s; casi todos, menos de 0,05 s

**Constraints**: sin conexión después de la primera visita (FR-014) y sin pedir nada a otros sitios (FR-013)

**Scale/Scope**: 55 módulos: 29 del programa, 21 de química del agua y 5 complementarios

## Constitution Check

| Principio | Cómo se cumple |
| --- | --- |
| I. Ningún número a ojo | `js/verificacion.js` compara el motor con valores publicados, PHREEQC y ejercicios resueltos (FR-004) |
| II. Real o modelo | Cada módulo trae `supuestos` y `fuentes`, y una prueba exige que existan (FR-008) |
| III. Se abre y funciona | Pruebas de copia local, sin conexión, sin 3D y en celular (FR-013, FR-014, FR-016, FR-017) |
| IV. Programa del curso | El seguimiento sale de la `unidad` de cada módulo, y una prueba lo comprueba (FR-009) |
| V. Del estudiante | Ningún archivo usa la red; solo la copia sin conexión la pide, y al mismo sitio (FR-015) |
| VI. Lo simple primero | Una sola biblioteca. Las pruebas usan lo que trae Node.js |

Revisado antes de investigar y después de diseñar: cumple, sin excepciones.

## Project Structure

### Documentation (this feature)

```text
specs/001-laboratorio-quimica/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Decisiones que se conservan y por qué
├── data-model.md        # Qué es un módulo, un reto, un simulacro y el avance
├── contracts/
│   └── modulo.md        # Qué debe traer un módulo para que la página lo muestre
├── quickstart.md        # Cómo comprobarlo
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
index.html               # La página
js/quimica.js            # Motor: estequiometría, ácido-base, carbonatos, cloro, oxígeno
js/fisicoquimica.js      # Motor: átomo, gases, termoquímica, cinética, electroquímica, Kps
js/agua.js               # Motor: alcalinidad, nitrógeno, Henry, metales, ósmosis, intercambio
js/datos.js              # Datos químicos, límites de la norma y bibliografía
js/modulos/              # Un archivo por tema
js/verificacion.js       # Valores de referencia
js/estudio.js            # Preguntas, problemas, guías y avance
js/simulacro.js          # Examen por seguimientos
js/paginas.js            # Portada, tabla periódica, calculadoras, datos, formulario
js/recorridos.js         # Temas en orden para una pregunta
js/escena3d.js, js/graficas.js, js/app.js, js/formato.js
css/estilos.css
sw.js, app.webmanifest   # Uso sin conexión e instalación en el celular
lib/                     # Three.js, tipografías e iconos, con sus licencias
pruebas/                 # Motor, especificación, navegador y versión de los archivos
skill/                   # La skill que genera el laboratorio
```

**Structure Decision**: un archivo por módulo y el motor aparte. Así se agrega un tema sin tocar la página,
y las cuentas se prueban sin abrir un navegador.

## Complexity Tracking

Sin excepciones a la constitución.
