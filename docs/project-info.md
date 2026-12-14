# Información del proyecto

## Qué es
My Pet es un juego web local de cuidado de una mascota. El personaje principal es un perro salchicha low-poly 3D de color marrón oscuro y canela, con collar azul y placa.

## Funciones previstas
- Bienvenida y elección del nombre.
- Necesidades de hambre, energía, higiene y diversión.
- Ducha de patio interactiva: arrastrar la manguera para mojar, pasar la esponja y enjuagar.
- Próximamente: comida, juego y descanso interactivos.
- Paseos y minijuegos con monedas.
- Accesorios y tienda como contenido de v2.
- Guardado local del progreso.

## Tecnología
- HTML, CSS y JavaScript.
- Geometría low-poly WebGL generada por el proyecto, sin librerías externas.
- Web Audio API para música continua y ladridos.
- `localStorage` para guardar el progreso; no se requieren cuentas ni backend.

## Audio
La app intenta iniciar la música al abrirse y la mantiene en bucle tras la primera interacción. Los navegadores pueden bloquear el audio automático hasta que se pulse el botón de inicio. El ladrido se reproduce durante la bienvenida, incluso cuando la música está silenciada.
