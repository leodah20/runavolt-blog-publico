## Lee una fila del inspector

El ejemplo utiliza una ruta ficticia y una dirección IP reservada para documentación.

| Campo | Ejemplo | Qué indica |
| --- | --- | --- |
| Capa | Puente HTTPS | El intercambio se observó en la entrada remota |
| Origen | 198.51.100.24 | Dirección externa observada mediante reenvío de confianza |
| Par local | Loopback | Par TCP que se conectó al servicio local |
| Método, ruta y estado | GET /api/exemplo/cases → 200 | Esta lectura recibió una respuesta |
| Perfil | Edición | Perfil de la sesión autenticada cuando se registró el intercambio |
| Entrada, salida y duración | 0 B, 2,4 KiB, 18 ms | Medidas de este intercambio HTTP |

Un proxy puede reenviar la dirección de origen. Úsala solo si la solicitud llega por el camino configurado y de confianza. Si el origen no puede determinarse con seguridad, márcalo como no disponible y presenta el par local por separado. La clasificación Android o web describe al cliente aparente y carece de valor como permiso.

## Inspección de aplicaciones y captura de paquetes

Un intercambio HTTP puede ocupar varios paquetes y un paquete con ACK no corresponde a una página completa. El mismo intercambio puede verse en el puente y en el colector. El inspector se limita a metadatos de la aplicación. Las tramas Ethernet, el tráfico ajeno y el contenido de mensajes quedan fuera de su alcance. Usa filtros de capa, ruta y estado para comparar observaciones equivalentes.

## Comprueba la señal antes de bloquear

Un 401 aislado puede corresponder a una sesión vencida. Un 403 puede indicar que se aplicó un permiso correctamente. Un 429 indica que se alcanzó un límite. Revisa la secuencia, la ruta, el perfil disponible y el comportamiento esperado. Los fallos repetidos pueden justificar investigar. Una IP compartida o una automatización legítima pueden hacer que un bloqueo general interrumpa el trabajo.

El inventario local de puertos y la exposición externa son medidas distintas. Un servicio que escucha en loopback queda dentro del equipo. Un túnel HTTPS puede publicar una ruta elegida. La consola permanece en local y excluye contraseñas, parámetros sensibles y cuerpos de solicitudes. Usa el [OWASP Top 10](https://owasp.org/projects/top-ten) al revisar controles y compara estos conceptos con el [capítulo sobre HTTP](04-http-apis-e-redes.md).

## Investiga cada conexión por separado

En la consola local probada en laboratorio, compara **último intento**, **última lectura correcta** y **próxima ejecución** en cada flujo. Un flujo sin conversación vinculada está inactivo. Un flujo que todavía no consiguió leer permanece sin confirmar. Una lectura correcta puede devolver cero mensajes.

En un caso ficticio de laboratorio, el conector de incidencias no puede leer su credencial mientras el flujo de conversaciones sigue funcionando. El resumen pide atención y el detalle indica al administrador que revise el almacén local. La cronología registra el resultado y la categoría del error sin guardar la credencial, el mensaje ni la respuesta del proveedor. El administrador puede solicitar otra lectura dentro del límite de frecuencia, con el mismo alcance y los mismos permisos de envío.

Estas funciones corresponden a la versión evaluada en el laboratorio local. El código público puede ser anterior.

## Ejercicio: 200, 401 y 502 en el mismo minuto

Una prueba recibe 200 en la página de inicio de sesión, 401 al pedir la lista sin sesión y después 502 en el puente para una petición autorizada. ¿Qué revisarías primero?

**Respuesta:** las dos primeras respuestas pueden ser correctas. El 502 apunta al camino entre el puente y el servidor local. Comprueba el estado del servicio, la hora y la capa antes de restablecer contraseñas o bloquear una IP.
