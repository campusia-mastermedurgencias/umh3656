# umh3656 · Emergencias médicas cardiovasculares fuera del hospital

Seis laboratorios interactivos y un simulacro tipo test para la asignatura 3656 del Máster Universitario en Medicina de Urgencias-Emergencias (UMH). Un solo fichero (`index.html`) que funciona en el navegador, sin cuenta y sin clave de IA. En español, inglés y portugués.

**Usar la app:** https://campusia-mastermedurgencias.github.io/umh3656/

> **Para aprender, no para atender.** Los casos son ficticios y las reglas, simplificaciones docentes. No sirve para decidir sobre pacientes reales ni debe contener datos de pacientes. La app no da dosis. Es una iniciativa de innovación docente, no una web oficial del máster.

## Qué hace

Cada laboratorio sigue el mismo ciclo: **predice**, **experimenta**, **explica** y **practica** con retos que genera y corrige el código. La guía solo tiene una unidad («Unidad 1»); los laboratorios salen de su descripción y sus competencias. El infarto y el donante en asistolia ya tienen laboratorio en la asignatura 3654, el ritmo de la parada y la adrenalina en la 3651, el ictus y la sepsis en la 3650 y el estadio de la hipotermia en la 3649.

| Laboratorio | Simulador | Fuente |
|---|---|---|
| RCP básica | Frecuencia, profundidad y fracción de compresión | ERC 2021 (Olasveengen et al.); Meaney et al. (2013); Christenson et al. (2009) |
| Taquicardias | Algoritmo de taquicardia con pulso | ERC 2021 (Soar et al.) |
| Bradicardias | Frecuencia por cuadros grandes y algoritmo de bradicardia | ERC 2021 (Soar et al.) |
| Insuficiencia cardiaca aguda | Perfiles húmedo/seco y frío/caliente; presión de pulso proporcional | Nohria et al. (2003); Stevenson y Perloff (1989); ESC 2021 (McDonagh et al.) |
| Emergencias hipertensivas | Presión arterial media y objetivo según el órgano afectado | van den Born et al. (2019) |
| Parada hipotérmica | Descargas y adrenalina según la temperatura; traslado a ECLS | ERC 2021 (Lott et al.) |

Según la guía, el examen son **tres casos clínicos en línea con preguntas de respuesta corta encadenadas** (60 %); el 40 % restante es la calificación práctica y el «study question», y el taller de arritmias y reanimación es obligatorio. La guía no da penalización. El **simulacro** de la app es una práctica tipo test propuesta: 30 preguntas de cuatro opciones, +1 por acierto y 0 por fallo o en blanco. No es el examen oficial ni usa sus preguntas.

## Contenido y revisión

La guía de la UMH (curso 2026-27) no publica resultados de aprendizaje. La app usa como tales, copiados literalmente, su objetivo y tres de sus competencias. **Temas, casos, retos, pistas y textos son propuestas pendientes de revisión por el profesorado.** El panel del profesorado permite descargar `labs.json`, corregirlo y volver a cargarlo.

## IA y privacidad

La IA es opcional. Con la clave del estudiante se activa un tutor socrático inspirado en Kestin et al. (2025, doi:10.1038/s41598-025-97652-6); el código elimina las frases que revelan la respuesta. Todo se guarda en el navegador. Solo con el tutor sale hacia el proveedor el reto y lo que se escribe, con los datos personales enmascarados y tras un aviso.

## Límites

- Los algoritmos son simplificaciones de las guías europeas; no sustituyen a los protocolos del servicio ni al taller práctico.
- La presión de pulso proporcional se describió en insuficiencia cardiaca crónica.
- La app no da dosis.
- No se ha probado con estudiantes ni con claves de IA reales.

## Desarrollo

```bash
python3 build.py
node tests/nucleo_test.cjs && node tests/retos_test.cjs
python3 tests/smoke_test.py      # necesita Playwright; axe-core opcional
```

## Autoría

- Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Universidad Miguel Hernández de Elche
- Luis Manuel Hernández Blasco ([0000-0001-7484-2452](https://orcid.org/0000-0001-7484-2452)), Universidad Miguel Hernández de Elche
- Ricardo Serrano García (ORCID pendiente), Universidad Miguel Hernández de Elche
- Francisca López Sánchez (ORCID pendiente), Universidad Miguel Hernández de Elche
- Julián Vitaller Burillo (ORCID pendiente), Universidad Miguel Hernández de Elche (profesorado externo)
- Juan Manuel Caturla Such (ORCID pendiente), Universidad Miguel Hernández de Elche (profesorado externo)
- Virginia Pardo Correcher (ORCID pendiente), Universidad Miguel Hernández de Elche (profesorado externo)
- José Cánovas Robles (ORCID pendiente), Universidad Miguel Hernández de Elche (profesorado externo)

## Investigación

La app no produce por sí sola evidencia publicable. Para publicar resultados hacen falta la aprobación del OEP de la UMH, consentimiento informado y, idealmente, un prerregistro en OSF.

## Licencia

MIT. Véase `LICENSE`.
