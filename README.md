# Universal Controller Tester

Universal tester for videogame controllers.

Probador de controles de videojuegos en línea. Corre completo en el navegador: no instala nada y las mediciones no salen del computador.

Qué hace:

- Parte en una pantalla neutra: muestra los controles que detecta y deja explorar los disponibles. En gris, los que se irán sumando.
- Identifica el adaptador y marca en la foto del control lo que se presiona.
- Prueba los motores de vibración, incluso en adaptadores de PS2 que el navegador no maneja por sí solo.
- Corre un diagnóstico automático en reposo y una prueba guiada botón por botón.
- Arma un informe por unidad para copiar.
- Limpia el esquema al desenchufar un control, o al mantener Select + Start dos segundos, para probar el siguiente.

## Controles con esquema propio

| | DualShock 2 | DualShock 4 |
|---|---|---|
| Conexión | Adaptador USB, 28 en el catálogo | Cable USB, Bluetooth o adaptador inalámbrico de Sony |
| Pruebas propias | Botón Analog, formatos de vibración por adaptador | Panel táctil, sensores de movimiento, gatillos, barra de luz, parlante, audífonos, micrófono, batería |
| Revisión | No llega por USB: se anota la letra de la etiqueta trasera (A, H o M) | Generación (CUH-ZCT1 o ZCT2), placa JDM, firmware y firma de Sony |

La placa del DualShock 4 se deduce de la versión de hardware que declara su firmware. La autenticidad se comprueba con un desafío al azar que el control firma con un certificado de Sony.

## Out of Control!

<img src="juego/medios/logo.svg" alt="Out of Control!" width="420">

Juego de prueba en tercera persona: Chispa, una técnica encogida, limpia de bichos zombis el interior de un control. Usa los 16 botones, los dos sticks y los dos motores de vibración, con un patrón propio para cada arma. Al terminar indica qué botones faltó usar.

## Requisitos

Brave, Chrome o Edge en un computador. La vibración por adaptador usa WebHID, que no existe en Firefox, Safari ni en teléfonos. La primera vez el navegador pide elegir el adaptador en una lista, y puede volver a pedirlo al enchufarlo de nuevo.

## Archivos

- `index.html`: el tester completo, sin compilación.
- `juego.js` y `juego/`: el juego. Se carga solo al abrirlo. Modelos, texturas, sonido y música se generan por código.
- `lib/three.js`: versión reducida de three.js 0.188, con licencia MIT (`lib/three-LICENSE.txt`).
- `inicio.js`: pantalla de inicio y lista de controles.
- `ds4.js`: esquema, lectura directa y pruebas del DualShock 4.
- `ds2.jpg`: foto del DualShock 2. La del DualShock 4 se pide a Wikimedia Commons; si no carga, queda la silueta.
- `pruebas/`: pruebas automáticas con Playwright y adaptadores simulados.

## Créditos

- Foto del DualShock 4: [Sebastiaan Broekhoven, ITEagle Europe](https://commons.wikimedia.org/wiki/File:Sony_DualShock_4_wireless_controller_for_PlayStation_4_(black)_-_top_view.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), recortada.
- Protocolo del DualShock 4: `hid-playstation` del kernel de Linux y SDL; tabla de placas, [dualshock-tools](https://github.com/dualshock-tools/dualshock-tools.github.io) (MIT); verificación de la firma, a partir de [WebHID-DS4](https://github.com/hcodes/WebHID-DS4) de Denis Seleznev (MIT); sonido por Bluetooth, [DS4AudioStreamer](https://github.com/nefarius/DS4AudioStreamer) (MIT) y psdevwiki.
- Fotos de la pantalla de inicio: [Evan-Amos](https://commons.wikimedia.org/wiki/User:Evan-Amos), dominio público, salvo [DualSense](https://commons.wikimedia.org/wiki/File:Playstation_DualSense_Controller.png), de Alex Cochrane, CC BY-SA 4.0, y [Xbox Series](https://commons.wikimedia.org/wiki/File:Xbox_Series_Controller_Gold_Shadow_Special_Edition.jpg), de Serhio Magpie, CC BY 4.0. Se piden a Wikimedia Commons.
- Foto del DualShock 2: [«DualShock2.png»](https://commons.wikimedia.org/wiki/File:DualShock2.png), de Alphathon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), recortada. `ds2.jpg` conserva esa licencia, sea cual sea la del código.
- Tipografía del juego y base del logo: Slackey, de Font Diner (Sideshow), licencia Apache 2.0 (`juego/medios/slackey-LICENSE.txt`).
- Asignaciones de botones: SDL_GameControllerDB.
- Protocolos de vibración: controladores HID del kernel de Linux.
