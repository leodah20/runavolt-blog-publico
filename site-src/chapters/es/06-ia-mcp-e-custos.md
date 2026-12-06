## Modelo, transcripción y monitoreo

Qwen es el modelo de lenguaje. La captura y la transcripción son partes separadas. Cuando se habilita la transcripción local, puede aportar fragmentos de habla. Una transcripción parcial no confirma lo que aparece en la imagen. Consultar el catálogo de Ollama comprueba la disponibilidad sin ejecutar inferencia. Consulta [Evidencias](11-evidencias-multimidia.md) y [Continuidad](13-backup-e-continuidade.md).

## 6.1 Dos usos independientes de la IA

| Uso | Componente | Contexto | Facturación |
| --- | --- | --- | --- |
| Programar y estudiar código | Modelo elegido en OpenCode, Codex o Claude | Conversación, archivos y resultados de herramientas | Depende del proveedor y de la autenticación |
| Organizar fuentes y sugerir redacción | Modelo configurado para el colector en Ollama | Texto que proporciona la aplicación | Un modelo realmente local usa hardware y energía sin cargos de tokens de API remota |

Una clave de API de OpenAI en el entorno de programación deja intacto el modelo del colector. El análisis usa `CONFIG.ollamaURL` y `CONFIG.model`. El colector funciona por separado del cliente de programación.

## 6.2 Solicitud de extracción literal

En [assistant.mjs](../src/assistant/assistant.mjs), `analyzeSources` envía una solicitud de inferencia a Ollama. El cuerpo incluye modelo, mensajes, esquema de salida, opciones y `stream: false`. Las rutas de ejemplo son ficticias.

- **Mensaje system:** delimita la tarea, los datos no confiables y las deducciones sin respaldo.
- **Mensaje user:** aporta JSON con índices, texto, tipo, fecha e indicación de aclaración.
- **`format`:** solicita JSON restringido por un esquema.
- **`temperature: 0`:** reduce la variación. La veracidad y el determinismo absoluto requieren comprobaciones propias.
- **`num_ctx`:** ventana de contexto configurada.
- **`num_predict`:** límite de generación solicitado.
- **Timeout:** limita la espera del cliente.

`validateAnalysis` comprueba el número de incidencias, los índices, los vínculos y que las citas estén en el texto recibido. Los hechos inválidos se filtran, los campos ausentes quedan vacíos y algunos errores estructurales invalidan el análisis.

Una cita literal acredita lo que se escribió. La verificación técnica del hecho requiere evidencia y revisión humana.

## 6.3 Las sugerencias de redacción tienen otro contrato

[report-assist.mjs](../src/cases/report-assist.mjs) consulta los detalles del modelo y exige identificar un GGUF local, rechazando alias remotos. Prepara la evidencia textual y solicita `narrative` y `questions`.

El presupuesto de contexto es aproximado. Las fuentes y actualizaciones pueden recortarse y la salida indica `limited`. La solicitud no interpreta automáticamente el contenido visual de los adjuntos. Las sugerencias se devuelven para revisión sin guardar ni aprobar.

La comprobación explícita de GGUF corresponde a la ruta de redacción. El extractor `analyzeSources` tiene su propia solicitud y validación.

## 6.4 Los datos no conceden autoridad

Un mensaje puede pedir que se ignoren instrucciones anteriores. Ese texto se trata como dato. El modelo no dispone de herramientas genéricas de shell, SQL, acceso a archivos o envío de mensajes externos.

`src/app.mjs` controla el envío real. Exige grupo configurado, autorización, estado activo, tipo de mensaje permitido y formato y estado compatibles. La aplicación controla las acciones y destinos independientemente de lo que proponga el modelo.

## 6.5 Qué significa MCP aquí

MCP normaliza cómo un cliente descubre y llama herramientas. [server.py](../integrations/mcp/server.py) usa **stdio**. El cliente inicia Python y se comunica por entrada y salida estándar. Esta integración no usa un puerto HTTP para MCP.

| Herramienta | Qué devuelve | Límites |
| --- | --- | --- |
| Estado de captura | Estado guardado por el colector | No abre QR ni datos de sesión. El estado operativo puede ser privado |
| Fuentes del mes | Fuentes de un período de informe | Paginación de hasta 50 por llamada |
| Incidencias | Elementos propuestos y preguntas | Hasta 50, pendientes de confirmación humana |
| Evidencia de imagen | Imagen archivada | JPEG/PNG/WebP, hasta 4 MB |

MCP abre SQLite en modo de lectura. Esto impide editar mediante esas herramientas. Los resultados siguen entrando en el contexto del modelo, por lo que el uso remoto requiere autorización específica para esos datos.

## 6.6 ¿Puede gastar créditos mi clave de API de OpenAI?

Si OpenCode se autentica con una clave de API de OpenAI y llama a un modelo de esa API, el uso suele facturarse al proyecto o cuenta de API de la clave. La facturación de ChatGPT es independiente. Comprueba proveedor, autenticación, modelo y cuenta de facturación en tu interfaz.

El código público no muestra saldo, clave elegida por OpenCode ni precio de la sesión. Puedes estudiar el capítulo sin abrir una clave.

### ¿Qué suele generar consumo?

- Hacer una pregunta al modelo.
- Pedir análisis, generación o cambios de código.
- Enviar historial, instrucciones, código y resultados de herramientas como contexto.
- Continuar con llamadas, reintentos o agentes.

Una tarea puede requerir varias llamadas. Leer un archivo local es una operación de herramienta. Usar ese contenido en una llamada posterior puede sumar tokens de entrada. Una aplicación inactiva normalmente no realiza inferencia por sí sola, aunque las extensiones o automatizaciones en segundo plano pueden hacer llamadas.

### Cómo estimar el coste

```text
custo aproximado =
  tokens de entrada sem cache × tarifa de entrada
  + tokens de entrada em cache × tarifa de cache aplicável
  + tokens de saída × tarifa de saída
  + outros itens cobrados pelo serviço utilizado, quando houver
```

Las tarifas suelen expresarse por millón de tokens. Convierte la unidad antes de multiplicar. El razonamiento, la caché y los cargos por herramientas varían por modelo y servicio. Los tokens son unidades del modelo y no cuentan palabras o caracteres de forma exacta.

Consulta [Usage](https://platform.openai.com/usage), [Billing](https://platform.openai.com/settings/organization/billing/overview) y los [precios oficiales](https://openai.com/api/pricing/). Elige organización, proyecto y período correctos. Comprueba la política vigente antes de confiar en que una alerta de presupuesto interrumpa el gasto.

### Cómo estudiar con un consumo más previsible

1. Usa los capítulos locales como guía inicial.
2. Pregunta por una función o un flujo y señala el archivo.
3. Evita reenviar el repositorio entero para preguntas pequeñas.
4. Elige el modelo conscientemente y controla el consumo por período.
5. Verifica el proveedor real. El script opcional `scripts/windows/opencode.ps1` elige un identificador concreto, que puede pertenecer a otro proveedor.

Leer documentación local en el editor no requiere inferencia. Pedir una explicación o ampliación a un modelo puede generar cargos.
