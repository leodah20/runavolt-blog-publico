## Cuando aparece otro lenguaje

En Android, Java inicia la aplicación y proporciona el puente con WebView. La interfaz y las reglas de negocio permanecen en las capas web y Node.js. Aplica la autorización en el servidor. Lee [Interfaz y experiencia](05-interface-e-experiencia.md) antes de [Acceso remoto y Android](09-acesso-remoto-e-android.md).

## 2.1 Lenguaje, entorno de ejecución, biblioteca y protocolo

| Término | En este proyecto |
| --- | --- |
| Lenguaje | JavaScript, Python, PowerShell y SQL |
| Entorno de ejecución | Node.js ejecuta JavaScript fuera del navegador. Python ejecuta integraciones |
| Biblioteca | `cryptography`, utilidades de prueba y bibliotecas de integración |
| Protocolo | HTTP entre el navegador y Node.js, MCP por stdio |
| Persistencia | SQLite guarda tablas en un archivo |
| Marcado y estilo | HTML describe la estructura y CSS controla la presentación |

JavaScript es el lenguaje y Node.js es su entorno de ejecución. Dos procesos del mismo ordenador pueden comunicarse por una API.

## 2.2 JavaScript moderno en el código

El [manifiesto del paquete](../package.json) declara `type: "module"`. Los módulos del servidor usan `.mjs`, `import` y `export`. Los scripts npm actuales no declaran compilación de TypeScript ni empaquetador.

### Variables, objetos y funciones

```js
// Exemplo didático independente, com dados fictícios.
const fonte = { text: 'Equipamento em teste', hasMedia: false };
const texto = String(fonte.text || '').trim();
const temTexto = valor => valor.length > 0;
console.log(temTexto(texto)); // true
```

- `const` impide reasignar la variable. El objeto todavía puede cambiar.
- `let` permite reasignar una referencia.
- Un objeto agrupa propiedades. Una función recibe valores y devuelve un resultado o produce un efecto.
- `Object.freeze` en `CONFIG` impide cambiar las propiedades directas. La congelación es superficial.

### Sintaxis que encontrarás

| Sintaxis | Significado | Dónde observarla |
| --- | --- | --- |
| `const { Client } = pkg` | Desestructura una propiedad | `src/app.mjs` |
| `{ ...r, isClarification: true }` | Crea una copia superficial con un campo adicional | `src/assistant/assistant.mjs` |
| `item.answerIds?.length` | Acceso opcional si `answerIds` es nulo o falta | Asistente y panel |
| `valor ?? fallback` | Usa el valor alternativo solo para `null` o `undefined` | Historial y cierre |
| `valor || fallback` | Usa el valor alternativo para cualquier valor falsy, incluido `0` y `''` | Configuración y textos |
| `!!valor` | Convierte a booleano | `inScope` |
| `a === b` | Igualdad estricta sin coerción de tipos | Validaciones |
| `array.map(fn)` | Transforma cada elemento | Construcción de respuestas |
| `array.filter(fn)` | Conserva los elementos que cumplen el predicado | Colas y filtros |
| `new Set(ids)` | Colección de valores únicos | Fuentes y vínculos |
| `new Map()` | Asocia claves con valores | Sesiones de la Central |

### Los tipos dinámicos requieren validación en ejecución

El JSON recibido puede contener un objeto, un array, `null` o valores inesperados. Comprueba tipos, tamaños, formatos y campos permitidos. Consulta `CaseBoard.change` y `validateAnalysis` para ver contratos validables en ejecución.

`JSON.parse` convierte texto en valores. La validación comprueba esos valores frente al contrato. `JSON.stringify` convierte valores en texto, mientras que el cifrado requiere otra operación.

## 2.3 Trabajo asíncrono con Promise, async y await

`fetch` devuelve una Promise para un resultado futuro. `await` suspende esa función hasta que llega el resultado. Durante la espera de red puede continuar otro trabajo.

```js
// Esboço didático; não é uma chamada para executar em produção.
async function consultar(fetcher, caminho) {
  const resposta = await fetcher(caminho);
  if (!resposta.ok) throw new Error('Consulta falhou');
  return resposta.json();
}
```

- `enqueue` encadena Promises para serializar la captura de mensajes.
- `schedule` usa un temporizador para agrupar entradas cercanas antes de analizarlas.
- `busy` impide el solapamiento de una operación específica.
- `try/catch/finally` gestiona fallos y libera el estado cuando hay una excepción.
- `void connect()` descarta el valor de la Promise en ese punto y la operación continúa. La respuesta HTTP puede llegar antes de terminar el vínculo.
- `AbortSignal.timeout` limita la espera. El procesamiento remoto puede continuar.

La cola de Promises en memoria se pierde cuando termina el proceso. La cola SQLite permite retomar el trabajo tras un reinicio.

## 2.4 Clases, composición e inyección de dependencias

`ReportAssistant`, `CaseBoard`, `MonthlyClosing` y `RecoveryQueue` agrupan estado y operaciones. `src/app.mjs` crea las instancias y aporta dependencias mediante objetos de configuración.

`RecoveryQueue` recibe `deliver` y `now`. Puede usar una función de entrega proporcionada desde fuera y una prueba puede controlar el reloj. `ReportAssistant` admite una función `analyze` alternativa para simular la IA en pruebas sin usar el modelo real.

Esto es **inyección de dependencias**. Facilita las pruebas y reduce el acoplamiento directo a la red, al tiempo y a servicios externos.

## 2.5 Python e interoperabilidad

En [server.py](../integrations/mcp/server.py), `def` declara una función, la indentación define bloques y `@mcp.tool(...)` registra una función como herramienta. Una anotación como `month: str` describe el contrato. Las validaciones en ejecución siguen siendo necesarias.

`with connection() as db` delimita el uso de la conexión. Las consultas usan parámetros. Python y Node.js pueden intercambiar información en representaciones distintas:

- **Bytes:** datos binarios.
- **Base64:** codificación de bytes como texto.
- **JSON:** representación textual de estructuras.
- **Cifrado:** protección mediante una clave.

Node.js invoca `vault.py` con `execFileSync` y argumentos separados. El proceso Python consulta la credencial indicada. Mantén ese script dentro del flujo previsto, porque su salida contiene una clave.

## 2.6 PowerShell, HTML, CSS y SQL

- **PowerShell:** `$variavel`, `param`, funciones y pipelines de objetos automatizan Windows. Dot sourcing (`. arquivo.ps1`) carga funciones en el ámbito actual. Consulta `start.ps1` y `runtime.ps1`.
- **HTML:** estructura botones, campos, secciones y las cinco pantallas. Consulta `web/cases.html`.
- **CSS:** controla el diseño, la adaptación y la impresión. `web/draft.css` define la presentación del borrador y su versión impresa.
- **SQL:** define consultas y cambios en tablas. `SELECT` lee, `INSERT` crea y `UPDATE` modifica. Una transacción agrupa cambios.

## 2.7 Principios que se ven en el código

| Principio | Ejemplo | Beneficio |
| --- | --- | --- |
| Responsabilidad delimitada | `core.mjs` agrupa pequeñas operaciones comunes | Lectura y pruebas más sencillas |
| Validar en los límites | La API y la salida de IA se validan | La entrada inválida queda fuera del estado aceptado |
| Denegar fuera del alcance | `inScope` exige el grupo configurado y captura activa | Captura delimitada |
| Conservar antes de enriquecer | Guardar el texto antes de descargar archivos | El fallo de un adjunto conserva el texto |
| Trazabilidad | El hecho conserva `sourceId` y el perfil conserva eventos | La revisión puede verificar el origen |
| Idempotencia | Claves primarias e `INSERT OR IGNORE` | Repetir ciertas operaciones evita duplicados |
| Concurrencia optimista | El perfil exige la `version` actual | Una edición obsoleta no sobrescribe otra ventana |

Estas garantías tienen límites. Eliminar duplicados locales deja el comportamiento de la entrega externa como una cuestión separada.
