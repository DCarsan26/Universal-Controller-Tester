# Universal Controller Tester

Universal tester for videogame controllers.

Probador de controles de videojuegos en línea. Corre completo en el navegador: no instala nada y las mediciones no salen del computador.

Qué hace:

- Identifica el adaptador y marca en la foto del control lo que se presiona.
- Prueba los motores de vibración, incluso en adaptadores de PS2 que el navegador no maneja por sí solo.
- Corre un diagnóstico automático en reposo y una prueba guiada botón por botón.
- Arma un informe por unidad para copiar.
- Limpia el esquema al desenchufar un control, o al mantener Select + Start dos segundos, para probar el siguiente.

El piloto es el DualShock 2 con adaptador USB. Hay 28 adaptadores en el catálogo.

## Out of Control!

<img src="juego/medios/logo.svg" alt="Out of Control!" width="420">

Juego de prueba en tercera persona: Chispa, una técnica encogida, limpia de bichos zombis el interior de un control. Usa los 16 botones, los dos sticks y los dos motores de vibración, con un patrón propio para cada arma. Al terminar indica qué botones faltó usar.

## Requisitos

Brave, Chrome o Edge en un computador. La vibración por adaptador usa WebHID, que no existe en Firefox, Safari ni en teléfonos. La primera vez el navegador pide elegir el adaptador en una lista, y puede volver a pedirlo al enchufarlo de nuevo.

## Archivos

- `index.html`: el tester completo, sin compilación.
- `juego.js` y `juego/`: el juego. Se carga solo al abrirlo. Modelos, texturas, sonido y música se generan por código.
- `lib/three.js`: versión reducida de three.js 0.188, con licencia MIT (`lib/three-LICENSE.txt`).
- `ds2.jpg`: foto del control.
- `pruebas/`: pruebas automáticas con Playwright y adaptadores simulados.

## Créditos

- Foto: [«DualShock2.png»](https://commons.wikimedia.org/wiki/File:DualShock2.png), de Alphathon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), recortada. `ds2.jpg` conserva esa licencia, sea cual sea la del código.
- Tipografía del juego y base del logo: Slackey, de Font Diner (Sideshow), licencia Apache 2.0 (`juego/medios/slackey-LICENSE.txt`).
- Asignaciones de botones: SDL_GameControllerDB.
- Protocolos de vibración: controladores HID del kernel de Linux.
