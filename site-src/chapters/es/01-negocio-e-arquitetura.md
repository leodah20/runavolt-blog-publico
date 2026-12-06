## Cómo leer esta guía

Los capítulos describen una instalación de referencia. La demostración pública es estática y utiliza ejemplos ficticios. En la instalación de referencia, la Central funciona en el ordenador y se accede por HTTPS desde el navegador o el APK de Android. El panel de Operaciones queda fuera de esa ruta de acceso. Para seguir el recorrido de red, consulta el [capítulo sobre acceso remoto y Android en portugués](https://leodah20.github.io/runavolt-blog-publico/estudos/09-acesso-remoto-e-android.html).

## 1.1 ¿Qué problema estamos resolviendo?

El registro comienza en un canal que el equipo ya utiliza. En el prototipo de entrada, la persona elige una foto y escribe una frase sobre lo ocurrido. Así puede continuar con su trabajo sin volver a escribir el texto ni adjuntar cada foto a un formulario. El asistente conserva las fuentes capturadas, extrae contexto, sugiere categorías y ayuda a vincular las actualizaciones con la incidencia correspondiente. El equipo verifica y completa la información cuando puede. Si el vínculo no está claro, el material queda pendiente de revisión.

En la oficina ficticia, alguien comunica que el aire acondicionado de la sala de reuniones no enciende y recibe el número de incidencia. Cada proyecto comienza por la rutina del equipo: qué registrar, qué entradas están autorizadas y cómo organizar categorías, etapas y permisos. La pantalla de conversación ilustra el flujo.

Al cierre del mes, el equipo revisa las incidencias seleccionadas y exporta un ZIP con contexto, evidencias e instrucciones de redacción. Según la configuración, puede redactar en un asistente autorizado, incluso en una conversación existente, o mediante un flujo local. El equipo inicia la exportación y la Central no envía información automáticamente a otros servicios.

### Vocabulario del dominio

| Concepto | Significado | Distinción |
| --- | --- | --- |
| Fuente | Registro archivado que respalda una información | La aprobación del hecho requiere un paso aparte |
| Incidencia | Solicitud de servicio que se sigue con fuentes y actualizaciones | Un mensaje aislado puede ser una de sus fuentes |
| Hecho extraído | Fragmento literal asociado a un campo | Un diagnóstico técnico exige confirmación |
| Contexto | Ubicación, equipo, incidencia, procedimiento y resultado o pendiente | Puede reunirse antes de la conclusión técnica |
| Etapa | En curso, en espera, reprogramada, cancelada, cerrada o desconocida | Es independiente de que el contexto esté completo |
| Período de informe | Mes sujeto a revisión | La fecha exacta del servicio es otro dato |
| Borrador | Versión preparada para revisar e imprimir | La aprobación final es un paso aparte |

**Ejemplo ficticio:** «El aire acondicionado de la sala de reuniones no enciende. En espera de una visita técnica». El texto registra una incidencia y una dependencia. La causa, la sustitución y la normalización quedan sin confirmar hasta la revisión.

## 1.2 Arquitectura de la instalación de referencia

```mermaid
flowchart LR
  W[Foto y descripción seleccionadas] --> A[Validar la entrada]
  A --> C[Confirmar con el número de incidencia]
  A --> D[(SQLite: fuentes y estados)]
  E[Correo: conversaciones e incidencias autorizadas] --> S[Vincular a la incidencia correspondiente]
  S --> D
  A --> R[Cola persistente]
  R --> I[Asistente y validación]
  I <--> O[Ollama local]
  I --> D
  B[Navegador del usuario] <--> H[HTTP local: interfaz y API]
  H <--> D
  H --> M[Revisión mensual / TXT / ZIP / borrador]
  P[Python: MCP de solo lectura] --> D
```

La persona elige la evidencia y describe lo ocurrido. La entrada valida el contenido, devuelve el número de incidencia y conserva la fuente. El equipo revisa la incidencia en la Central antes de exportarla. Un canal de correo autorizado y configurado puede añadir información a una incidencia existente.

SQLite es una biblioteca que abre un archivo local. El navegador muestra la interfaz y se comunica con la aplicación mediante HTTP. El código de la aplicación accede a la base de datos.

## 1.3 Mapa del repositorio

| Ruta | Responsabilidad | Por dónde empezar |
| --- | --- | --- |
| `src/app.mjs` | Composición de componentes, captura, vinculación, servidor y envío controlado | `capture`, `connect`, `http.createServer` |
| `src/config.mjs` | Valores predeterminados y validación de configuración | `CONFIG` |
| `src/core.mjs` | Cifrado, alcance y normalización de fuentes | `seal`, `open`, `inScope`, `recordOf` |
| `src/assistant/` | Análisis, vinculación de respuestas, preguntas y confirmaciones | `ReportAssistant`, `validateAnalysis` |
| `src/cases/board.mjs` | Reglas y cambios de incidencias | `CaseBoard.summary`, `change` |
| `src/cases/stage.mjs` | Etapa operativa basada en evidencias y ajustes humanos | `classifyStage`, `currentStage` |
| `src/cases/http.mjs` | Rutas de la Central y entrega de los archivos de interfaz | `createCaseHandler` |
| `src/cases/history.mjs` | Fuentes sin incidencia y vínculos revisados | `HistoricalCases` |
| `src/cases/history-media.mjs` | Respuestas HTTP de adjuntos históricos | `sendHistoryMedia` |
| `src/cases/closing.mjs` | Revisión de fuentes, decisiones mensuales y liberación del borrador | `MonthlyClosing` |
| `src/cases/report-assist.mjs` | Sugerencias de texto con Ollama | `suggestNarrative` |
| `src/cases/report-archive.mjs` | Extracción de texto, huella y paquete ZIP | `extractionText`, `buildReportZip` |
| `web/` | HTML, CSS y JavaScript ejecutados en el navegador | `cases.js`, `closing.js` |
| `integrations/mcp/` | Protocolo de lectura, configuración de Python y almacén seguro | `server.py`, `envconfig.py`, `vault.py` |
| `scripts/` | Diagnóstico, pruebas de interfaz y operación en Windows | `doctor.mjs`, `windows/start.ps1` |
| `tests/` | Comportamientos verificados con ejemplos sintéticos | `core.test.mjs`, `cases.test.mjs` |

### Módulos de apoyo del asistente

- `followup.mjs` busca continuidad entre los registros y las incidencias existentes.
- `media-context.mjs` sugiere texto cercano como contexto para archivos sin descripción.
- `intake.mjs` procesa texto y reconoce confirmaciones de entrada.
- `receipts.mjs` registra las confirmaciones de respuestas y sus estados de entrega.

## 1.4 Tres capas para razonar sobre los cambios

1. **Presentación** abarca pantallas, formularios y eventos de clic en `web/`.
2. **Aplicación y dominio** incluyen el enrutamiento en `http.mjs` y las reglas de `board.mjs`, `closing.mjs` y el asistente.
3. **Infraestructura** incluye SQLite, el sistema de archivos, Chrome, HTTP de Ollama y credenciales de Windows.

La etiqueta de un botón pertenece a la presentación. Rechazar una fecha inválida es una regla del servidor. Recuperar una conexión pertenece a la infraestructura. Algunas clases también acceden directamente a la base de datos.

## 1.5 Qué existe y dónde termina

La implementación incluye seguimiento, historial, revisión mensual, extracción TXT y ZIP, sugerencias de texto locales y un borrador imprimible cuando se cumplen las condiciones de revisión. La generación integral del informe final, la interpretación de fotografías o audios y el explorador técnico interactivo quedan fuera de lo implementado.

**Pregunta de revisión:** Si la IA extrae los cinco campos, ¿podemos cerrar la incidencia? El contexto completo y la etapa operativa son conceptos distintos. El equipo verifica la evidencia operativa antes del cierre.
