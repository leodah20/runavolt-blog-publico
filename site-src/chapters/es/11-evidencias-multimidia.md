## Cuatro registros pueden describir una visita

En la entrada de ejemplo, el equipo elige la foto o el vídeo pertinente y escribe una frase. El sistema no necesita leer conversaciones de terceros. Un hilo de correo autorizado puede aportar un PDF a la misma incidencia. Cada fuente respalda algo distinto. En **Evidencias**, quien revisa puede describir lo que muestra cada adjunto conservando el original. Las evidencias seleccionadas durante la revisión mensual pueden acompañar la exportación.

```mermaid
flowchart LR
  A[Mensaje y archivo disponible] --> B[Conservar origen]
  B --> C[Texto o habla transcrita]
  C --> D{Incidencia identificada?}
  D -->|Evidencia suficiente| E[Vincular a la incidencia]
  D -->|Ambigua| F[Pendiente de revisión]
  E --> G[Añadir contexto manual del adjunto]
```

## Vínculo fuerte, candidatos y duplicados

Empieza por el código de incidencia, una respuesta citada o un hilo en seguimiento. La combinación de **equipo y ubicación** puede distinguir dos activos parecidos. Una actualización que confirma la misma prueba para dos equipos existentes puede pertenecer a ambas incidencias. Si solo dice «ha vuelto» y hay dos candidatos, deja el registro pendiente en lugar de usar la hora como única prueba.

Evita repetir respuestas o copias de la misma evidencia dentro de una incidencia. Dos fotos diferentes con la misma descripción son dos fuentes visuales. La identidad del mensaje y la identidad del contenido cumplen papeles distintos. Consulta el [gestor de archivos históricos](../src/cases/history-media.mjs) y la [integración de correo](../src/cases/support-mail.mjs). Las copias públicas del código pueden ser anteriores al piloto.

## La transcripción cubre el habla

La transcripción local, cuando está disponible, extrae habla dentro de los límites de procesamiento. No permite determinar qué mostraba una pantalla si nadie leyó sus caracteres. Puede omitir una negación, confundir un nombre o recoger habla sin relación con el trabajo. Comprueba el original o una nota verificada. Si un archivo sigue en cola, revisa los estados de captura y análisis antes de actuar sobre la aplicación.

## El correo puede cambiar lo que queda pendiente

Las respuestas en un hilo autorizado completan el historial y los adjuntos aceptados pueden convertirse en evidencias. «Enviaré el presupuesto revisado» puede dejar pendiente ese presupuesto. La compra, la instalación y el restablecimiento siguen requiriendo evidencia.

## Ejercicio: tres mensajes, dos destinos

Llegan dos fotos diferentes con la misma descripción y un vídeo que explica una prueba en los equipos de las salas A y B. ¿Cómo los guardarías?

**Resultado esperado:** conserva las dos fotos, vincula cada una según su fuente y usa la transcripción como texto auxiliar. Actualiza las dos incidencias si el mensaje respalda el resultado de ambas. Deja sin asignar cualquier imagen ambigua y pide contexto desde la aplicación por defecto.
