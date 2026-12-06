## Del 5G a la misma Central

Imagina la recepción de un edificio. La dirección te lleva al lugar, la puerta protege la entrada y la credencial determina dónde puedes entrar. En el piloto, el APK abre la dirección HTTPS de la Central. La base de datos y el servidor siguen en el ordenador.

```mermaid
flowchart LR
  A[Android o navegador] -->|HTTPS| B[Entrada del túnel]
  B --> C[Agente en el ordenador]
  C --> D[Puente de la Central]
  D -->|Ruta y sesión permitidas| E[API local]
  E --> F[(SQLite y evidencias)]
```

El **túnel** lleva el tráfico al ordenador sin publicar el puerto del colector. El **puente** reenvía un conjunto explícito de rutas y aplica las comprobaciones de inicio de sesión y de la solicitud. El **colector** archiva fuentes y ejecuta la aplicación. Si el ordenador se apaga, el origen deja de estar disponible aunque la dirección siga resolviendo. SQLite y Ollama permanecen en local. Consulta la [documentación de endpoints HTTPS de ngrok](https://ngrok.com/docs/gateway/endpoints/http).

## Dos accesos, dos límites

| Acceso | Primer control | Qué sigue siendo necesario |
| --- | --- | --- |
| Privado, por Tailscale Serve | Dispositivo y cuenta autorizados en la tailnet | Permisos de la aplicación y servidor disponible |
| Piloto sin VPN, por túnel HTTPS | Dirección pública y certificado válido | Inicio de sesión individual, sesión, permisos y servidor disponible |
| GitHub Pages | Documentación pública | Páginas estáticas sin conexión con la API real |

La VPN conecta el dispositivo a una red privada. El túnel entrega solo el servicio reenviado expresamente. El acceso local sigue sirviendo para diagnosticar problemas de conexión móvil o de acceso remoto.

## Cuándo actualizar el APK

Una corrección de HTML o CSS servida por la Central puede aparecer en el navegador y en la aplicación sin reinstalar. Los cambios en la pantalla de inicio, la dirección compilada, el comportamiento del WebView o los recursos incluidos pueden requerir otro APK. Prueba un flujo autenticado en ambas interfaces y distingue una instalación nueva de una actualización. La [documentación del panel privado](../docs/PAINEL-PRIVADO.md) describe la opción de red privada.

## Ejercicio: funciona en el ordenador y falla por 5G

La Central abre en el ordenador. Por 5G se carga la página de inicio de sesión, pero la lista de incidencias devuelve 401. ¿Qué respondió ya?

**Respuesta:** funcionaron la resolución de nombre, HTTPS y el retorno de una respuesta a la pantalla. El 401 apunta a autenticación ausente o inválida para esa solicitud. Comprueba la sesión y la solicitud antes de reiniciar procesos. Un fallo al establecer HTTPS sería otro síntoma.
