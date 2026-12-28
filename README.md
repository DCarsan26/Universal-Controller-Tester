# Universal Controller Tester

Universal tester for videogame controllers.

Probador de controles de videojuegos en línea. Corre completo en el navegador: no instala nada y las mediciones no salen del computador.

Qué hace:

- Identifica el adaptador y marca en la foto del control lo que se presiona.
- Prueba los motores de vibración, incluso en adaptadores de PS2 que el navegador no maneja por sí solo.
- Corre un diagnóstico automático en reposo y una prueba guiada botón por botón.
- Arma un informe por unidad para copiar.

El piloto es el DualShock 2 con adaptador USB. Hay 28 adaptadores en el catálogo.

## Requisitos

Brave, Chrome o Edge en un computador. La vibración por adaptador usa WebHID, que no existe en Firefox, Safari ni en teléfonos.

## Archivos

- `index.html`: toda la aplicación, sin compilación ni dependencias.
- `ds2.jpg`: foto del control.
- `pruebas/`: pruebas automáticas con Playwright y adaptadores simulados.

## Créditos

- Foto: [«DualShock2.png»](https://commons.wikimedia.org/wiki/File:DualShock2.png), de Alphathon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), recortada. `ds2.jpg` conserva esa licencia, sea cual sea la del código.
- Asignaciones de botones: SDL_GameControllerDB.
- Protocolos de vibración: controladores HID del kernel de Linux.
