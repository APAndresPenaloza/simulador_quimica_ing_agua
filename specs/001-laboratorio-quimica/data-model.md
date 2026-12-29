# Data Model: Laboratorio de química general y del agua

## Módulo

Un archivo de `js/modulos/`. Lo que debe traer está en [contracts/modulo.md](./contracts/modulo.md).

`grupo` es `general` o `agua`. `unidad` va de `U1` a `U6` y decide el seguimiento; los módulos de agua no la
llevan. `comp: 1` marca un tema fuera del programa.

## Reto

| Campo | Qué es |
| --- | --- |
| `q` | El enunciado, con números al azar |
| `r` | La respuesta, como número |
| `un` | Su unidad |
| `tol`, `abs` | Cuánta diferencia se acepta: en proporción (2 % si no dice nada) o en la misma unidad |
| `e` | Cómo se llega a la respuesta |

## Simulacro

Se arma con el seguimiento, el tipo de preguntas, el nivel, la cantidad y el código. Con código, los números
al azar salen de él y por eso el examen se repite igual. Se guardan los ocho últimos resultados.

## Avance

Se guarda en el navegador con la clave `quim-lab-1` seguida de la dirección de la página, para que dos
laboratorios publicados en el mismo sitio no se mezclen.

| Dato | Qué guarda |
| --- | --- |
| `id`, `p` | El último módulo y los valores que tenía cada uno |
| `av` | Por módulo: visto, teoría abierta, reto resuelto y mejor resultado en las preguntas |
| `sim` | Los ocho últimos simulacros: fecha, seguimiento, aciertos, preguntas y tiempo |
| `lab`, `calc` | Lo que escribió en las guías y en las calculadoras |
| `tema`, `nivel` | Si prefiere claro u oscuro, y el nivel de los retos |
| `prop` | La propiedad que miraba en la tabla periódica |

El avance de un módulo va de 0 a 1: verlo pesa 0,15; abrir la teoría, 0,20; resolver un reto, 0,35; y las
preguntas, 0,30 según los aciertos. Lo que un módulo no trae no cuenta.
