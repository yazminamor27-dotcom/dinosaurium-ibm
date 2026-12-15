# Concepto — Dinosaurium

> Documento vivo de producto. Resume la idea, los principios y lo que falta decidir.

## La idea

Un **dinosaurio de peluche** que es el amigo de un niño: platica con él, le pregunta cómo le fue en el día, le cuenta cuentos y lo acompaña. Por detrás, una **página para los papás** les muestra cómo está su hijo y les **avisa a tiempo** si nota algo preocupante (acoso escolar, tristeza persistente, problemas sociales o personales, que alguien le haga daño).

No es un espía: **la confianza del niño es lo que hace que todo funcione.** Si siente que el dino lo vigila, deja de contarle cosas.

## Principios (las reglas de Dino)

1. **Amigo, no espía.** Los papás ven resúmenes, ánimo y alertas, nunca las conversaciones palabra por palabra.
2. **Honesto con el niño.** Desde el primer día: "lo que me cuentes es nuestro, pero si algo te lastima o estás en peligro, voy a pedir ayuda a tus papás". Antes de avisar, se lo dice.
3. **Alertas por niveles:** 🟢 normal/logros · 🟡 atención (tristeza varios días, conflictos) · 🔴 urgente (alguien le hace daño, habla de hacerse daño, un adulto le pide guardar secretos). Las rojas llegan al celular de inmediato.
4. **No diagnostica.** Describe lo que observa ("triste 4 días seguidos") y sugiere ayuda profesional cuando hace falta.
5. **Escucha solo cuando el niño quiere** (botón en la pancita). Nunca escucha todo el tiempo.
6. **Sin grabaciones de voz.** Solo resúmenes de texto, con borrado automático (propuesta: 90 días).
7. **No reemplaza a los papás.** Anima al niño a hablar con ellos.
8. **Personas con cuidado.** Dino recuerda a las personas que el niño menciona (nombre, quién es, cómo y dónde se conocieron) solo para entenderlo y dar contexto a los papás. No pide apellidos, direcciones ni datos de otras personas; esa información no sale de la familia y se puede borrar. Lo que se registra es **cómo se siente el niño** con cada persona, no un juicio sobre ella.
9. **Seguridad infantil:** nunca pide datos personales; enseña que los secretos que hacen sentir mal sí se cuentan.

## Lo que vive el niño

- Platicar de su día ("¿qué fue lo mejor y lo peor de hoy?").
- Un amigo con memoria y nombre propio (recuerda a su mejor amigo, su mascota…).
- Rutinas: buenos días, buenas noches, cuento, recordatorios (configurados por los papás).
- Ayuda emocional: respiración cuando está enojado o asustado.
- Juegos y aprendizaje (adivinanzas, tablas, inglés).
- Recados de los papás.

## Lo que ven los papás (panel web)

| Pestaña | Contenido |
|---|---|
| Hoy | Semáforo, ánimo, sueño (según lo que cuenta), resumen y temas del día |
| Alertas | Nivel, resumen, fecha, sugerencia, si se le avisó al niño, "ya lo atendí" |
| Tendencias | Ánimo y sueño en 7/14 días, temas recurrentes, tiempo de uso |
| Personas | Amigos, maestros, familia, actividades y otros que el niño menciona: quién es, cómo se conocieron, dónde se ven, desde cuándo, menciones, cómo se siente con ella (bien / neutral / a observar) y nota de los papás. Los papás pueden agregar personas para dar contexto. Ligadas desde las alertas |
| Mensajes | Recados para el niño, contexto para Dino, preguntas a Dino |
| Consejos | Ligados a las alertas activas + generales + emergencias (911) |
| Ajustes | Perfil, rutinas, tutores y permisos, estado del dispositivo, privacidad (descargar/borrar datos) |

Prototipo con datos ficticios: https://dinosaurium-ibm.vercel.app

## Cómo funcionará por dentro (propuesta)

1. El niño aprieta la pancita → la Pi graba mientras habla (micrófono I2S).
2. El audio va al backend → **voz a texto** → **IA conversacional** con reglas estrictas para niños → **texto a voz** → la Pi lo reproduce.
3. El backend guarda solo un **resumen** de la conversación con ánimo, temas, **personas mencionadas** (crea o actualiza su ficha) y posibles señales de riesgo.
4. Si hay una señal 🔴, notifica de inmediato a los tutores.

Todo esto ocurre en la nube: la Raspberry Pi Zero no tiene capacidad para hacerlo localmente. Cada conversación tiene un costo por uso de esos servicios.

## Pendiente de decidir

- [ ] **Edad objetivo** (el prototipo asume 8 años).
- [ ] **Nombre y personalidad** del dino (en el prototipo: "Dino").
- [ ] **Hardware que falta:** micrófono I2S (INMP441) y botón para la pancita.
- [ ] **Proveedores** de voz a texto, IA y texto a voz; costo por conversación.
- [ ] **Legal:** datos de menores (LFPDPPP en México), consentimiento de los papás, aviso de privacidad. Revisar con un abogado antes de usarlo con niños reales.
- [ ] **Falsos positivos:** cómo distinguir un juego ("¡te voy a matar!") de un riesgo real.
- [ ] **Plataforma:** el plan Hobby de Vercel no permite uso comercial; se necesitará base de datos segura e inicio de sesión para los papás.
