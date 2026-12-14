# My Pet

Juego web local de cuidado de una mascota, con un patio sencillo y una ducha interactiva. El personaje es un perro salchicha low-poly 3D, marrón y canela, con collar azul y placa. Los accesorios personalizables quedan para la v2.

## Abrir el juego

Puedes abrir `app/static/index.html` en el navegador o iniciar un servidor local desde PowerShell:

```powershell
py -m http.server 8000 --directory app/static
```

Luego visita `http://127.0.0.1:8000`. El navegador puede pedir una interacción antes de permitir reproducir audio; pulsa **¡Sí, quiero jugar!** para activar la música y el saludo del cachorro.

## Pruebas

No se necesitan dependencias de Node. Ejecuta las pruebas con:

```powershell
node --test tests/*.test.js
```

## Estructura

- `app/static/`: interfaz, lógica del juego, motor 3D y arte.
- `docs/project-info.md`: alcance y decisiones del proyecto.
- `PLAN.md`: fases de desarrollo.
- `tests/`: comprobaciones automatizadas sin dependencias externas.
- `e2e/`: guía para futuras pruebas de recorrido completo.
