# Tasks: Laboratorio de química general y del agua

**Input**: Design documents from `/specs/001-laboratorio-quimica/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: la constitución pide una prueba por requisito.

El laboratorio ya estaba publicado. Estas tareas comprueban cada requisito contra lo que hay y agregan las
pruebas que faltaban.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (otros archivos, sin depender de tareas abiertas)
- **[Story]**: historia de spec.md a la que pertenece

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Instalar Spec Kit 1.5.1 en `.specify/` y `.claude/skills/`
- [x] T002 Escribir las reglas del proyecto en `.specify/memory/constitution.md`
- [x] T003 [P] Dar una sola orden para todas las pruebas, `npm test`, en `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T004 Exigir en `pruebas/especificacion.test.js` que cada requisito tenga una prueba que lo nombre
- [x] T005 Abrir la página en un navegador de prueba desde `pruebas/navegador.test.js`, sin pintar el 3D

**Checkpoint**: un requisito sin prueba hace fallar `npm test`.

---

## Phase 3: User Story 1 - Entender un tema moviendo sus valores (Priority: P1)

**Independent Test**: elegir un caso, mover un control y comparar con una cuenta a mano.

- [x] T006 [US1] Relacionar FR-001, FR-002 y FR-003 con las pruebas de `pruebas/motor.test.js`
- [x] T007 [P] [US1] Abrir todos los módulos, pestañas y casos en `pruebas/navegador.test.js` (FR-002)
- [x] T008 [P] [US1] Probar el enlace de un caso en `pruebas/navegador.test.js` (FR-005)

---

## Phase 4: User Story 2 - Practicar y saber si voy bien (Priority: P1)

**Independent Test**: resolver un reto y escribir la respuesta con coma y con punto.

- [x] T009 [US2] Relacionar FR-006 y FR-007 con las pruebas de `pruebas/motor.test.js`
- [x] T010 [P] [US2] Exigir teoría, supuestos, problema resuelto, preguntas y fuentes en
  `pruebas/especificacion.test.js` (FR-008)

---

## Phase 5: User Story 3 - Presentar un simulacro por seguimiento (Priority: P1)

**Independent Test**: armar el mismo examen dos veces y calificarlo completo y en blanco.

- [x] T011 [US3] Relacionar FR-009, FR-010 y FR-011 con las pruebas de `pruebas/motor.test.js`
- [x] T012 [P] [US3] Probar la nota de un simulacro completo y de uno en blanco en
  `pruebas/navegador.test.js` (FR-010)

---

## Phase 6: User Story 4 - Trabajar con mis propias medidas (Priority: P2)

**Independent Test**: abrir la guía de *Volumetría*, cambiar un volumen y comparar el resultado con una
cuenta a mano.

- [x] T013 [US4] Comprobar que la hoja de cada guía use los datos del estudiante en
  `pruebas/especificacion.test.js` (FR-022)
- [x] T014 [P] [US4] Relacionar FR-012 y FR-020 con las pruebas de `pruebas/motor.test.js`

---

## Phase 7: User Story 5 - Confiar en los números (Priority: P2)

**Independent Test**: comparar un valor de *Verificación* con su fuente.

- [x] T015 [US5] Exigir que cada valor de referencia coincida y diga de dónde sale en
  `pruebas/especificacion.test.js` (FR-004)
- [x] T016 [P] [US5] Comparar los límites y los puntajes del IRCA con la Resolución 2115 en
  `pruebas/especificacion.test.js` (FR-021)

---

## Phase 8: User Story 6 - Tenerlo a mano en cualquier parte (Priority: P2)

**Independent Test**: abrir una copia con doble clic, y la página publicada sin conexión.

- [x] T017 [P] [US6] Probar que no pide nada a otros sitios ni envía datos en
  `pruebas/especificacion.test.js` (FR-013, FR-015)
- [x] T018 [P] [US6] Probar la copia sin conexión, con `sw.js` de verdad y la red cortada, en
  `pruebas/especificacion.test.js` (FR-014)
- [x] T019 [P] [US6] Probar qué pasa sin 3D en `pruebas/especificacion.test.js` (FR-016)
- [x] T020 [P] [US6] Probar el avance y el ancho en un celular en `pruebas/navegador.test.js` (FR-015,
  FR-017)
- [x] T021 [US6] Calcular la versión de los archivos con `pruebas/version.js` y exigir que esté al día
  (FR-018)

---

## Phase 9: Polish & Cross-Cutting Concerns

- [x] T022 [P] Comparar las cantidades del README con las del código en `pruebas/especificacion.test.js`
  (FR-019)
- [x] T023 [P] Explicar en `README.md` y `CLAUDE.md` cómo se trabaja con Spec Kit
- [x] T024 [P] Relacionar FR-023 con la prueba de los recorridos en `pruebas/motor.test.js`

---

## Dependencies & Execution Order

- T001 a T005 van antes que las historias.
- Las historias no dependen entre sí.

## Parallel Example: User Story 6

```text
T017 pruebas/especificacion.test.js
T020 pruebas/navegador.test.js
```

## Implementation Strategy

Primero las historias 1 a 3, que son el centro de todo lo demás. Un tema nuevo no se agrega aquí: va en su
propia carpeta de `specs/`.
