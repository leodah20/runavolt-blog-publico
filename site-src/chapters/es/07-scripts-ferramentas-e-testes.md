## Cuándo se cierra una funcionalidad aprobada

Agrupa implementación, pruebas y documentación en un commit coherente. Verifica los cambios de experiencia en la web y Android. Si cambia el comportamiento nativo, hace falta otro APK. Distingue validado, piloto y planificado en el capítulo correspondiente. Comprueba enlaces públicos y mantén los datos de operación fuera de la publicación. Consulta [Continuidad](13-backup-e-continuidade.md).

## 7.1 Los scripts npm son comandos con nombre

El [manifiesto del paquete](../package.json) contiene comandos que npm puede ejecutar por nombre. Consulta la [referencia de comandos](../COMANDOS.md) antes de usar los operativos.

| Script | Expansión actual | Función |
| --- | --- | --- |
| `start` | `node src/app.mjs` | Inicia la aplicación y accede a recursos de la instalación |
| `resume` | `node src/app.mjs --retry-authorized-link --enable-recovery` | Reanuda un vínculo autorizado y habilita recuperación |
| `doctor` | `node scripts/doctor.mjs` | Comprueba entorno, dependencias, navegador y modelo local |
| `test` | `node --test tests/*.test.mjs` | Ejecuta la suite automatizada |

Iniciar abre la base, consulta la clave y escribe estado. Para comprobar sintaxis, usa una herramienta que no inicie la aplicación. `doctor` lee configuración local y consulta el catálogo de Ollama sin abrir registros de fuentes ni la clave.

## 7.2 Dependencias directas y transitivas

Las dependencias directas varían según los conectores instalados. Puppeteer puede apoyar las pruebas de interfaz. Node.js ofrece módulos nativos de HTTP, cifrado y SQLite.

- `package.json` describe intención, scripts y restricciones.
- `package-lock.json` registra las versiones resueltas para instalaciones reproducibles.
- `node_modules` contiene paquetes instalados. Empieza por el código propio de la aplicación.
- `requirements.txt` describe dependencias de Python.
- Instalar puede ejecutar scripts de paquetes. Trátalo como una operación con efectos.

Empieza en `src/` e investiga dependencias cuando necesites entender el contrato que aportan.

## 7.3 Inicio en Windows

```text
start.ps1
  → carrega runtime.ps1
  → resolve esta instalação
  → inicia watchdog.ps1
      → mutex por instalação
      → consulta processo, heartbeat e transporte
      → aplica watchdog-policy.ps1
      → inicia/recupera coletor quando cabível
  → abre a Central, salvo opção Background
```

| Archivo | Función | Concepto |
| --- | --- | --- |
| [start.ps1](../scripts/windows/start.ps1) | Inicia supervisión y opcionalmente el navegador | Argumentos y creación de procesos |
| [runtime.ps1](../scripts/windows/runtime.ps1) | Resuelve configuración e identifica procesos de la instalación | Rutas, identidad y ciclo de vida |
| [watchdog.ps1](../scripts/windows/watchdog.ps1) | Supervisa y reintenta con demoras crecientes | Señal periódica, mutex y espera creciente |
| [watchdog-policy.ps1](../scripts/windows/watchdog-policy.ps1) | Decide cómo responder al estado observado | Política separada de la ejecución |
| [restart.ps1](../scripts/windows/restart.ps1) | Reinicia el colector identificado | Recuperación conservando la sesión |
| [opencode.ps1](../scripts/windows/opencode.ps1) | Abre el cliente de programación con un modelo concreto | Validación del catálogo y ejecución de CLI |

`runtime.ps1` identifica Node por ejecutable y ruta, y el navegador por perfil. Eso distingue el colector de procesos ajenos. Un mutex impide que dos supervisores compitan por la misma instalación.

Una señal reciente indica que algún código escribió estado. La comprobación de transporte verifica la conexión por separado. La pausa y la necesidad de volver a vincular son estados que se respetan. La supervisión usa la sesión iniciada en Windows y depende de que el equipo esté activo.

## 7.4 Otras herramientas

| Archivo | Función | Detalle |
| --- | --- | --- |
| [doctor.mjs](../scripts/doctor.mjs) | Requisitos previos | Indica fallo si queda algún requisito pendiente |
| [ui-smoke.mjs](../scripts/ui-smoke.mjs) | Pruebas de navegador con fuentes sintéticas | Necesita navegador y crea estado de pruebas |
| [probe.py](../scripts/probe.py) | Comprueba contratos HTTP y MCP | Consulta un servidor local y exige autorización operativa |

El probe consulta estado operativo e inicia MCP en modo de solo lectura. Su alcance excluye vincular canales externos o recuperar mensajes. Usa una suite aislada cuando la comprobación no deba consultar la instalación.

Los archivos locales sin versionar pueden ser adaptadores de compatibilidad o material privado. Para instalaciones nuevas, usa las entradas documentadas en `scripts/windows/` e `integrations/mcp/`.

## 7.5 Las pruebas como documentación ejecutable

Una prueba prepara el estado, ejecuta un comportamiento y comprueba una propiedad. La suite usa `node:test` y `node:assert/strict`.

| Archivos en `tests/` | Tema |
| --- | --- |
| `core.test.mjs` | Cifrado, integridad, alcance y mes en la zona horaria local |
| `assistant.test.mjs` | Extracción validada, respuestas, preguntas y confirmaciones |
| `recovery.test.mjs` | Recuperación persistente y reanudación |
| `transport.test.mjs`, `compat.test.mjs` | Conexión y compatibilidad de ID |
| `cases.test.mjs`, `case-workflow.test.mjs` | Panel, reglas de dominio y operaciones HTTP |
| `history-cases.test.mjs`, `media-context.test.mjs` | Historial, vínculos y contexto próximo a archivos |
| `stage.test.mjs` | Etapas basadas en evidencias de operación |
| `context-shortcut.test.mjs` | Aceptación de sugerencias con teclado |

En `core.test.mjs`, distingue descifrar, rechazar un AAD distinto y rechazar un cifrado alterado. Son propiedades diferentes.

Los dobles de prueba pueden proporcionar un reloj o una función de análisis. Así las pruebas de dominio evitan la IA y los servicios de mensajería reales. Los resultados respaldan los escenarios ejecutados. La cobertura del historial externo y el cierre real requieren evidencias propias.

## 7.6 Git y calidad de los cambios

Git versiona código y documentación. Las dependencias, los créditos y el estado de la conversación se gestionan aparte. Revisa la copia de trabajo para preservar cambios existentes.

Un cambio delimitado tiene objetivo claro, impacto conocido, verificación proporcionada y documentación. `git diff --check` detecta problemas de espacios. Las pruebas funcionales y la búsqueda de secretos son comprobaciones separadas.

**Ejercicio:** elige una prueba, describe en lenguaje sencillo qué comportamiento protege y señala un defecto que la haría fallar. Evita repetir la implementación en la aserción.
