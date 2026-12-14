# Guía de trabajo de My Pet

## Flujo
- Lee `docs/project-info.md` y `PLAN.md` antes de cambiar una fase.
- Trabaja una fase a la vez. Presenta el alcance de la siguiente fase y espera aprobación antes de programarla.
- Al terminar una fase, ejecuta sus comprobaciones y deja el resultado listo para revisión de la usuaria.
- No hagas commit hasta que la usuaria revise y apruebe esa fase.

## Convenciones
- Mantén el juego local y ligero. No agregues dependencias si la plataforma del navegador resuelve el objetivo.
- Mantén configuración sensible fuera del código y de Git; `.env.example` solo enumera valores ficticios o notas.
- Divide responsabilidades entre `app/static/game.js`, `app/static/pet3d.js` y `app/static/styles.css`.
- Mantén cada archivo por debajo de 500 líneas; separa por responsabilidad si se acerca al límite.
- La lógica de estado debe ser predecible y probarse sin depender de servicios externos.

## Seguridad y cambios
- Nunca guardes claves, contraseñas ni datos reales en el repositorio.
- No publiques, despliegues ni hagas push.
- No borres archivos del proyecto sin autorización.
- Conserva el progreso guardado localmente cuando cambies la interfaz.
