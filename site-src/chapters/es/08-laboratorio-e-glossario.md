# 8. Laboratorio guiado y glosario

[Índice](README.md)

## Antes de pasar a la operación

Después de los ejercicios básicos, explica la diferencia entre túnel y puente, IP observada e identidad de sesión, y hacer una copia y demostrar que se puede restaurar. Consulta los capítulos [9](09-acesso-remoto-e-android.md), [10](10-identidade-e-permissoes.md) y [13](13-backup-e-continuidade.md). Puedes hacer los ejercicios sin usar la Central en producción.

## 8.1 Método para explorar cualquier función

Completa una ficha:

```text
Archivo y símbolo:
Objetivo en el producto:
Entradas y tipos esperados:
Quién la llama:
Validaciones y límites:
Datos consultados:
Transformaciones:
Efectos (base de datos, red, archivos, envíos):
Salida:
Cómo falla:
Prueba que cubre el comportamiento:
```

Usa la ficha para seguir el recorrido de la salida de una función hasta la entrada de la siguiente.

## 8.2 Ejercicios progresivos

### A. Alcance · primeros pasos

Lee `groupOf` e `inScope` en [core.mjs](../src/core.mjs). Usa solo estos valores ficticios:

| Mensaje | Grupo configurado | En pausa | ¿Capturar? |
| --- | --- | --- | --- |
| `from: estudo@g.us` | `estudo@g.us` | No | ? |
| `from: outro@g.us` | `estudo@g.us` | No | ? |
| `fromMe: true, to: estudo@g.us` | `estudo@g.us` | No | ? |
| `from: estudo@g.us` | `estudo@g.us` | Sí | ? |
| `from: estudo@g.us` | Ninguno | No | ? |

**Respuesta:** sí, no, sí, no, no. Se supone que el resto de los campos son válidos y que no hay estado. Explica por qué los mensajes propios usan `to`.

### B. Fechas · instante y calendario

Lee `monthOf` y su prueba. En `2026-11-01T01:00:00Z`, ¿cuál es el mes del informe en la zona horaria de São Paulo que usa el código?

**Respuesta:** octubre. UTC y el calendario local pasan de un mes al siguiente a horas diferentes. La fecha real del trabajo mencionado en el texto es un dato aparte.

### C. Solicitudes · recorrido entre capas

Dibuja la consulta de un mes con estas cajas: `web/cases.js`, `createCaseHandler`, `CaseBoard.list`, SQLite y renderizado. Marca dónde se comprueba la cookie, se valida el mes, se calculan los resúmenes, se filtra visualmente por área de trabajo y se serializa la respuesta a JSON.

**Pista:** el handler comprueba la cookie y devuelve JSON. El dominio valida el mes y calcula los resúmenes. `renderList` aplica el filtro visual. La base de datos devuelve datos.

### D. Conflictos · dos ventanas

Ambas ventanas leen `version: 2`. La primera guarda una nota. La segunda intenta guardar sin recargar. Predice el estado y el siguiente paso.

**Respuesta:** conflicto `409`. Recarga, revisa el cambio y decide qué editar. Revisa la versión más reciente antes de volver a guardar.

### E. IA · estructura y evidencia

Fuente ficticia: «Detector del banco de pruebas pendiente de sustitución». El modelo devuelve `quote: "Detector sustituido y normalizado"`. Sigue `validateAnalysis`.

**Respuesta:** la cita no aparece en la fuente y los campos correspondientes siguen incompletos. Un JSON bien formado puede incluir afirmaciones sin respaldo.

### F. Recuperación · interrupción durante una tarea

Un trabajo estaba marcado como `processing` cuando el proceso se detuvo. ¿Qué pasa la próxima vez que se inicia `RecoveryQueue`? ¿Por qué importa un ID único?

**Respuesta:** vuelve a `pending`. Un intervalo solapado puede volver a encontrar la misma fuente y la clave primaria impide duplicar la entrada en la cola. Una entrega externa incierta requiere un tratamiento aparte.

### G. Cierre mensual · revisión desactualizada

El usuario confirma las fuentes y después se vincula otra respuesta al caso. Compara el cálculo de `stamp` con `sourceReviewState` en `MonthlyClosing`.

**Respuesta:** el cambio relevante altera el resumen criptográfico y la revisión pasa a `stale`. Hay que revisar de nuevo porque la aprobación anterior correspondía a otro conjunto de datos.

### H. Arquitectura · pequeña mejora en papel

Propón una etiqueta más clara para indicar que falta contexto con una fuente ficticia. Enumera:

1. Un criterio de aceptación visible para el usuario.
2. Los archivos que probablemente cambiarían.
3. Si cambia la presentación o también el contrato de la API.
4. Qué comprobación existente sería pertinente.

Si implementas la mejora más adelante, aísla el cambio y usa un entorno de pruebas con datos ficticios.

## 8.3 Rutas de lectura por tema

- **JavaScript:** `core.mjs` → pruebas del núcleo → `stage.mjs` → auxiliar `api` y `renderList` de la Central.
- **Backend/API:** servidor en `app.mjs` → `createCaseHandler` → `CaseBoard.change` → pruebas de casos.
- **Base de datos:** instrucciones `CREATE TABLE` → `save` del asistente → transacción de `change` → cierre mensual.
- **Redes:** mapa de procesos → solicitud del navegador → `verifyTransport` → stdio y HTTP.
- **Automatización en Windows:** `start.ps1` → política del watchdog → bucle del watchdog → funciones del entorno de ejecución.
- **IA:** `analyzeSources` → `validateAnalysis` → `suggestNarrative` → paquete de contexto → herramientas MCP.

## 8.4 Glosario esencial

| Término | Explicación |
| --- | --- |
| API | Contrato para que un componente solicite operaciones o datos a otro |
| Endpoint | Punto de acceso, a menudo un método y una ruta HTTP |
| Solicitud / respuesta | Los dos mensajes de una interacción |
| Cabecera | Metadatos de un mensaje HTTP |
| Payload / cuerpo | Contenido transportado o almacenado |
| JSON | Formato textual para objetos, listas y valores |
| Cookie | Dato que el navegador guarda y envía según reglas de alcance |
| Origin | Combinación de esquema, host y puerto |
| Loopback | Ruta de red hacia la misma máquina |
| Puerto | Identificador de servicio en una dirección de red |
| DNS | Resuelve nombres a direcciones. Una IP literal se puede usar directamente |
| TCP | Transporte orientado a conexión con un flujo ordenado de bytes |
| TLS | Protección criptográfica del transporte que usa HTTPS |
| DOM | Estructura de elementos que manipula el navegador |
| Bucle de eventos | Mecanismo que programa callbacks y trabajo asíncrono |
| Promesa | Representación de un resultado o fallo futuro |
| Debounce | Espera para agrupar eventos antes de procesarlos |
| Timeout | Tiempo máximo de espera |
| Reintento / backoff | Nuevo intento e intervalo entre intentos, a menudo creciente |
| Heartbeat | Señal periódica de actividad de un proceso |
| Mutex | Mecanismo de exclusión mutua entre ejecuciones |
| Idempotencia | Repetir una operación tiene el mismo efecto relevante que ejecutarla una vez |
| Transacción | Conjunto de cambios que se confirma o revierte como un bloque |
| Índice | Estructura que acelera ciertos patrones de consulta |
| WAL | Registro de escritura anticipada de SQLite, separado del archivo principal durante la operación |
| Hash / huella | Resumen que permite comparar contenido |
| AAD | Datos asociados que se autentican junto al texto cifrado y quedan legibles |
| Token de sesión | Valor aleatorio que permite reconocer una sesión |
| Token de modelo | Unidad de representación textual que utiliza el modelo y se contabiliza en el consumo |
| MCP | Protocolo para que los clientes de IA descubran y llamen herramientas |
| stdio | Entrada y salida estándar de un proceso |
| Mock / fake | Sustituto controlado de una dependencia durante las pruebas |
| Regresión | Comportamiento que deja de funcionar después de un cambio |
| Worktree | Directorio de trabajo asociado a un repositorio Git |

## 8.5 Referencias para profundizar

- [JavaScript · MDN](https://developer.mozilla.org/es/docs/Web/JavaScript/Guide)
- [HTTP · MDN](https://developer.mozilla.org/es/docs/Web/HTTP)
- [Node.js](https://nodejs.org/api/)
- [Python](https://docs.python.org/es/3/tutorial/)
- [PowerShell](https://learn.microsoft.com/es-es/powershell/)
- [SQLite · TRANSACTION](https://www.sqlite.org/lang_transaction.html)
- [SQLite · WAL](https://www.sqlite.org/wal.html)
- [Git](https://git-scm.com/book/es/v2)
- [Ollama · API](https://docs.ollama.com/api)
- [MCP](https://modelcontextprotocol.io/docs/getting-started/intro)
- [OWASP Top Ten](https://owasp.org/www-project-top-ten/)

Compara las referencias externas con el contrato del repositorio. Las versiones y capacidades de las bibliotecas pueden diferir de los ejemplos actuales.
