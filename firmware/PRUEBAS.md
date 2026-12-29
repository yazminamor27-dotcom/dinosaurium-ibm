# Plan de pruebas antes de producción

Orden: **protoboard primero, luego batería, luego dentro del dino.** Cada fase tiene su criterio de "pasa". No se avanza a la siguiente hasta que la anterior pase.

¿Por qué no armarlo directo en el dino?

- En la protoboard, un cable mal puesto se cambia en segundos.
- Dentro del dino, ese mismo error significa desoldar, y con riesgo de dañar una placa.
- Además, si algo falla con todo ya armado, no se sabe si es el código, el cableado, la batería o el espacio.

## Fase 0: Preparación

**Lugar**
- Mesa de madera o tapete antiestático, con buena luz.
- No trabajar sobre ropa, sillón ni alfombra.

**Persona**
- Pulsera antiestática ajustada a la piel y conectada a tierra.
- Sin anillos, pulseras ni reloj.
- Playera de algodón.

**Herramientas**
- Cautín con estaño y soporte.
- Multímetro.
- Pinzas.
- Cinta de aislar o termofit.
- Adaptador USB-C a USB-A para la Mac.

**Por conseguir**
- 2 resistencias de 100 kΩ.
- Un **conector que coincida con el de la batería** (3 pines, para no cortar sus cables).

**Software en la Mac**
1. Instala VS Code y la extensión **PlatformIO IDE**.
2. Abre la carpeta `firmware/` del repositorio.
3. La primera compilación descarga herramientas y tarda unos minutos.

**WiFi**
- La ESP32 **solo usa WiFi de 2.4 GHz**. Si el módem tiene dos redes, usa la que no dice "5G".
- Ten a mano un celular con hotspot para la prueba de "sin conexión".

**Seguridad de la LiPo**
- Nunca juntes el rojo con el negro.
- No la perfores ni la dobles.
- Cárgala sobre una superficie que no se queme y sin dejarla sola.
- Si se infla, deja de usarla.

## Fase 1: Solo la ESP32 por USB (sin soldar nada)

1. Conecta la ESP32 a la Mac por el puerto USB-C marcado **UART** (o COM).
2. En PlatformIO elige el entorno `dino-n16r8` (es el de por defecto) y presiona **Upload**.
   - Si no sube: mantén **BOOT**, presiona y suelta **RST**, y luego suelta BOOT.
3. Abre el **Serial Monitor** a 115200.
4. Presiona **RST** en la placa. Debe aparecer:
   ```
   [dino] Dinosaurium iniciando
   [wifi] Conectando (si no hay red guardada, abre la red Dino-XXXX)
   ```
5. El LED de la placa se pone **azul**.
6. Desde el celular, conéctate a la red **Dino-XXXX**.
   1. Se abre sola una página. Si no, entra a `192.168.4.1`.
   2. Toca **Configure WiFi**, elige la red de la casa (2.4 GHz) y escribe la contraseña.
7. En el monitor debe aparecer:
   ```
   [wifi] Conectado a <tu red>, IP 192.168.x.x
   [dino] API en línea, batería -1%
   ```
   `-1%` es normal: la medición de batería todavía no está conectada.
8. Presiona **RST** otra vez. Ahora debe conectarse solo, sin abrir el portal.

**Pasa si:** sube el programa, se configura el WiFi desde el celular, dice "API en línea" y al reiniciar se reconecta solo.

## Fase 2: Soldar pines (micrófono y amplificador)

1. **MAX98357A:** suelda la tira de 7 pines con las patas largas hacia abajo, del lado **contrario** a la bornera verde de la bocina. Si quedan del mismo lado, la bornera choca con la protoboard (se puede usar igual en la orilla de la protoboard, con la bornera colgando por fuera).
2. **INMP441:** suelda sus dos tiras de 3 pines con las patas hacia el lado contrario al agujerito del micrófono. El agujerito es por donde escucha y debe quedar libre.
3. Truco para que queden rectos: mete los pines en la protoboard, pon la placa encima y suelda ahí.
4. Revisa con lupa o con la cámara del celular que **ninguna soldadura toque a la de junto**.

**Pasa si:** cada soldadura se ve como un cono brillante, sin bolitas ni puentes.

## Fase 3: Bocina y amplificador (con el USB conectado)

Desconecta el USB antes de conectar cables.

**Cómo montar la ESP32.** No la claves en la protoboard: es tan ancha que tapa casi todos los agujeros. Déjala afuera y usa cables **macho-hembra**: la hembra va en el pin de la ESP32 y el macho en la protoboard.

| MAX98357A | ESP32-S3 |
|---|---|
| Vin | 5V |
| GND | GND |
| LRC | GPIO 16 |
| BCLK | GPIO 15 |
| DIN | GPIO 7 |
| SD | GPIO 17 |
| GAIN | sin conectar |

La bocina va a los tornillos verdes del amplificador: rojo al + y negro al −. Antes, mide la bocina en ohms: debe dar unos 4 a 8 Ω. Si la bocina trae un conector blanco pequeño, mete un cable macho-macho en cada agujerito o corta el conector y pela las puntas.

Las tres notas suenan **después** de conectarse al WiFi; si el LED se queda azul, falta configurar la red "Dino-XXXX".

1. Conecta el USB y presiona **RST**.
2. Al terminar de conectarse al WiFi deben sonar **tres notas que suben**.

**Pasa si:** se oyen las tres notas, claras y sin zumbido.

**Si no suena**, revisa en este orden:
1. Cables BCLK, LRC y DIN.
2. Que SD vaya al GPIO 17.
3. Que la bocina esté bien apretada en los tornillos.

## Fase 4: Micrófono y botón ("modo loro")

| INMP441 | ESP32-S3 |
|---|---|
| VDD | **3V3** (no 5V) |
| GND | GND |
| L/R | GND |
| SCK | GPIO 4 |
| WS | GPIO 5 |
| SD | GPIO 6 |

**Botón provisional:** un cable desde el **GPIO 1**. "Presionar" es tocar con ese cable cualquier **GND**; "soltar" es separarlo.

1. Mantén GPIO 1 tocando GND. Suena un **bip** y el LED se pone **rojo**.
2. Habla a unos 20 cm durante 3 segundos.
3. Suelta. El LED se pone **verde** y el dino repite lo que dijiste.
4. Prueba también:
   - una presión muy corta, de menos de 0.3 s: no debe repetir nada;
   - una presión larga, de más de 10 s: debe cortar a los 10 s.

**Pasa si:** se entiende la voz repetida.

**Si no funciona bien:**
- Si se oye muy bajito, en `include/config.h` cambia `MIC_GAIN_SHIFT` de 14 a 13 o 12 y vuelve a subir el programa.
- Si se oye saturado, súbelo a 15.
- Si solo se oye ruido o silencio, revisa L/R a GND y los cables SCK, WS y SD.

## Fase 5: Prueba de "sin conexión"

1. Borra el WiFi guardado: con el USB conectado, mantén GPIO 1 tocando GND y presiona **RST**. Sigue tocando 5 s hasta que suene un tono que baja.
2. Configura el dino con el **hotspot del celular**.
3. Apaga el hotspot. En menos de 1 minuto debe sonar el **tono grave largo** ("sin conexión"), **una sola vez**.
4. Prende el hotspot. Al reconectarse debe sonar el **agudo corto** ("en línea").
5. Al terminar, vuelve a configurar el WiFi de la casa: repite el paso 1 y luego la configuración de la Fase 1, paso 6.

**Pasa si:** cada aviso suena una sola vez por cambio, no cada minuto.

## Fase 6: Batería, cargador y elevador (sin el USB de la ESP32)

> **Importante:** desde aquí, **nunca conectes el USB de la ESP32 mientras el dino esté encendido con batería**. Para subir programa, primero apaga el interruptor.

1. **Cargar la batería:**
   1. Conecta la LiPo al TP4056: rojo a **B+**, negro a **B−**. El cable amarillo se aísla con cinta y no se conecta.
   2. Conecta un cargador de celular al USB-C del TP4056. El LED **rojo** indica que está cargando; el **azul o verde**, que terminó (1 a 2 h).
2. **Ajustar el elevador**, con nada más conectado a su salida:
   1. Conecta **OUT+ / OUT−** del TP4056 al **interruptor** y del interruptor a **VIN+ / VIN−** del MT3608.
   2. Enciende el interruptor y mide **VOUT+ / VOUT−** con el multímetro.
   3. Gira el tornillito azul hasta que marque **5.0 V** (entre 4.9 y 5.2 V está bien). Es de muchas vueltas: puede tardar en cambiar.
   4. Apaga el interruptor.
3. **Alimentar el circuito:**
   1. Desconecta el USB de la ESP32.
   2. Conecta **VOUT+** al pin **5V** de la ESP32 y al **Vin** del amplificador, y **VOUT−** a **GND**.
4. Enciende el interruptor. Deben sonar las **tres notas** y debe funcionar el modo loro igual que con USB.
5. **Medir la batería:**
   1. Pon las dos resistencias de 100 kΩ en serie entre **B+** y **GND**.
   2. Conecta el punto medio a **GPIO 2**.
   3. Para ver el monitor: **apaga el interruptor** (la batería deja de alimentar el circuito) y conecta el USB. El divisor sigue midiendo la batería porque está antes del interruptor.
   4. Mide la batería con el multímetro y compara con el porcentaje que dice el monitor.

**Pasa si:** el elevador marca 5.0 V, el dino funciona solo con la batería y el porcentaje tiene sentido. Por ejemplo: 4.1 V es alrededor de 90 %; 3.7 V, alrededor de 28 %.

## Fase 7: Autonomía

1. Carga la batería completa.
2. Deja el dino encendido sin USB y usa el modo loro unas 5 veces por hora.
3. Anota la hora de inicio y la hora en que suena el aviso de **batería baja** (dos tonos graves).
4. Anota también si algo se calienta: la batería, el elevador o el amplificador.

**Pasa si:** aguanta varias horas y nada se calienta al grado de no poder tocarlo.

## Fase 8: Botón original de la panza

1. En la placa pequeña del botón del dino (6 cables), pon el multímetro en **continuidad**, el modo que pita.
2. Busca el **par de cables que pita solo al presionar** el botón. Esos dos van a GPIO 1 y GND.
3. Los otros 4 cables probablemente son la luz de colores. Por ahora no se usan.

**Pasa si:** el modo loro funciona con el botón original.

## Fase 9: Prueba de acomodo dentro del dino (sin soldar)

1. Mide los espacios con una regla:
   - el hueco de la tarjeta original;
   - el portapilas: la batería mide unos 43 × 30 × 9.5 mm;
   - el soporte de la bocina.
2. Acomoda las piezas sueltas dentro para decidir dónde va cada una:
   - **la batería**, lejos de tornillos y bordes filosos;
   - **el USB-C del TP4056**, alcanzable para cargar;
   - **el interruptor**, alcanzable desde fuera;
   - **el micrófono**, frente a un orificio.
3. Toma fotos y mándamelas.

## Fase 10: Versión soldada (placa perforada) y re-prueba

1. Corta la placa perforada al tamaño del hueco.
2. Pasa el circuito de la protoboard igual. Usa cable de silicón para la batería, la bocina y la energía.
3. Antes de conectar la batería, mide continuidad **entre 5V y GND** y entre **B+ y B−**: **no debe pitar**. Si pita, hay un corto.
4. Repite las **fases 3 a 6** con la versión soldada.
5. Cierra el dino y repite las **fases 3, 4 y 5** ya cerrado, porque la carcasa puede tapar el micrófono o la bocina.

## Antes de dárselo a un niño

Esto sigue siendo un prototipo. Antes de que lo use un niño:

- La batería debe ir **fija y protegida**: que no se pueda sacar, aplastar ni perforar. Todos los tornillos cerrados.
- La carga la hace un adulto.
- Hay que cerrar los pendientes de privacidad y la revisión legal de `recovery.md`.

## Registro de resultados

| Fase | Fecha | ¿Pasó? | Notas |
|---|---|---|---|
| 1. ESP32 + WiFi | 2026-12-28 | Sí | Subido desde la PC de Carlos |
| 2. Soldadura de pines | 2026-12-28 | Sí | Pines del amplificador quedaron del lado de la bornera; se usa en la orilla de la protoboard |
| 3. Bocina | 2026-12-28 | Sí | Suenan las tres notas |
| 4. Micrófono / modo loro | | | |
| 5. Sin conexión | | | |
| 6. Batería y elevador | | | |
| 7. Autonomía | | | horas: |
| 8. Botón original | | | |
| 9. Acomodo | | | |
| 10. Versión soldada | | | |
