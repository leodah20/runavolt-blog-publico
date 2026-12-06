## Cómo estudiar el contrato

Todas las rutas del capítulo son ficticias. OpenAPI describe métodos, entradas y respuestas. Swagger UI es una interfaz local para consultar el contrato. Distingue el contrato de API, el acceso remoto y la medición HTTP con [Acceso remoto](09-acesso-remoto-e-android.md) y [Operaciones](12-operacoes-e-seguranca.md).

## 4.1 ¿Qué componentes se comunican?

| Origen → destino | Transporte | Función |
| --- | --- | --- |
| Navegador → Node.js | HTTP por loopback en el laboratorio | Archivos de interfaz y API de la aplicación |
| Node.js → Ollama | HTTP local configurado por el operador | Catálogo e inferencia de texto |
| Navegador → API de entrada | HTTPS o entorno local aislado | Validar la foto y la descripción elegidas |
| Cliente de IA → proceso MCP Python | stdio | Invocar herramientas de solo lectura |
| Node.js o Python → SQLite | Acceso al archivo local | Persistencia sin puerto de base de datos |
| OpenCode → proveedor seleccionado | API remota si el modelo es remoto | Programación y conversación con facturación independiente |

Loopback permanece en el equipo. Las integraciones externas y los modelos remotos siguen necesitando conectividad. El colector funciona aunque OpenCode esté cerrado.

## 4.2 Anatomía de una URL y de una solicitud HTTP

```text
http://localhost:8080/api/exemplo/cases?month=2026-11
│      │         │    │          └─ query string
│      │         │    └─ caminho (path)
│      │         └─ porta do processo servidor
│      └─ endereço de loopback
└─ protocolo
```

`GET` consulta una representación. `POST` envía una operación. El controlador define qué hace cada operación. El proyecto también usa POST para pedir una extracción con la selección en el cuerpo.

**Ejemplo ficticio** de una sesión establecida, sin credenciales reales:

```http
GET /api/exemplo/cases?month=2026-11 HTTP/1.1
Host: localhost:8080
Cookie: case_session=<cookie omitido>
```

Respuesta simplificada y ficticia:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: no-store

{"untrusted":true,"month":"2026-11","items":[]}
```

El estado indica el resultado HTTP, `Content-Type` describe la representación y el cuerpo contiene los datos. Un JSON con `ok: true` puede indicar que un trabajo empezó mientras la conexión o importación sigue en curso.

## 4.3 Recorrido de una consulta

```mermaid
sequenceDiagram
  participant U as Usuario
  participant B as web/cases.js
  participant H as createCaseHandler
  participant C as CaseBoard
  participant D as SQLite
  U->>B: Elige el mes del informe
  B->>H: GET /api/exemplo/cases?month=...
  H->>H: Comprueba Host y sesión
  H->>C: list(month, carry, archived)
  C->>D: Consulta elementos y perfiles
  D-->>C: Metadatos y contenido cifrado
  C->>C: Descifra y prepara resúmenes
  C-->>H: Objeto de lista
  H-->>B: JSON y estado HTTP
  B->>B: Aplica filtros y representa el DOM
```

El navegador recibe resúmenes y fuentes permitidas por la ruta. La aplicación consulta SQLite. El enrutamiento de este camino usa `node:http` y controladores propios.

## 4.4 Catálogo de rutas

Las rutas del laboratorio son ficticias. Usa la documentación local autorizada para conocer el contrato de la instalación. `:code` indica `R-` seguido de ocho caracteres hexadecimales en mayúsculas. `:n` indica el índice numérico de la fuente.

### Pantallas

| GET | Pantalla |
| --- | --- |
| `/` | Configuración y conexión |
| `/exemplo/chamados` | Central |
| `/exemplo/historico` | Fuentes sin incidencia |
| `/exemplo/fechamento` | Revisión mensual |
| `/exemplo/minuta` | Borrador imprimible |

### Configuración y captura (sesión `session`)

| Método y ruta | Entrada principal | Efecto o respuesta |
| --- | --- | --- |
| `GET /api/exemplo/status` | Sin parámetros | Estado operativo, potencialmente privado |
| `GET /api/exemplo/month` | Parámetro `month` | Hasta 500 fuentes del período |
| `GET /api/exemplo/assistant` | Sin parámetros | Estado del asistente y elementos |
| `POST /api/exemplo/connect` | `consent: true` | Inicia el vínculo asíncrono |
| `POST /api/exemplo/select` | `id` de grupo disponible | Fija el grupo y habilita la captura |
| `POST /api/exemplo/pause` | Cuerpo JSON | Alterna la pausa, con efecto distinto si se repite |
| `POST /api/exemplo/questions` | `enabled` booleano | Permite mensajes automáticos |
| `POST /api/exemplo/context` | `id` de la fuente | Revisa una fuente bajo autorización |
| `POST /api/exemplo/history` | `month` | Inicia la importación del período |

### Central, historial y cierre (sesión `case_session`)

| Método y ruta | Entrada principal | Efecto o respuesta |
| --- | --- | --- |
| `GET /api/exemplo/cases` | `month`, `carry=1`, `archived=1` | Lista y metadatos |
| `GET /api/exemplo/cases/runtime` | Sin parámetros | Resumen de conexión y sincronización |
| `GET /api/exemplo/cases/:code` | Código en la ruta | Detalle, contexto, fuentes y eventos |
| `POST /api/exemplo/cases/:code` | `kind`, `version` y campos de acción | Modifica perfil, contexto, nota, tarea, resolución, archivo/restauración o unión |
| `GET /api/exemplo/cases/:code/media/:n` | Índice | Vista previa validada |
| `GET /api/exemplo/cases/:code/attachment/:n` | Índice y `download=1` opcional | Adjunto archivado |
| `POST /api/exemplo/cases/:code/photo` | Bytes JPEG, PNG o WebP | Foto local, límite de 5 MB |
| `GET /api/exemplo/cases/history` | `month`, `offset`, `ignored=1` o `targets=1` | Fuentes sin vínculo o destinos disponibles |
| `POST /api/exemplo/cases/history` | `kind`: `prepare`, `assign`, `ignore`, `restore` o `recheck` | Operación local sobre historial |
| `GET /api/exemplo/cases/history/media` | `month`, `id`, `ignored`, `download` | Vista previa o descarga elegible |
| `GET /api/exemplo/cases/closing` | `month` | Revisiones, candidatos y comprobaciones |
| `POST /api/exemplo/cases/closing` | `version`, `kind` y campos de acción | Guarda fuentes, preventivas, ajustes o decisiones |
| `POST /api/exemplo/cases/closing/context` | `codes` | Texto de extracción y huella |
| `POST /api/exemplo/cases/closing/package` | `codes`, `fingerprint` | ZIP coherente con la extracción preparada |
| `POST /api/exemplo/cases/closing/local` | `codes` con un código | Sugerencia local de texto para revisar |
| `GET /api/exemplo/cases/closing/draft` | `month` | Datos del borrador tras las comprobaciones |
| `GET /api/exemplo/cases/closing/cover` | `month` | Portada privada cuando se cumplen las condiciones |

Las rutas de cierre usan `month` como parámetro de consulta incluso en POST. Consulta `CaseBoard.change` y `MonthlyClosing.save` para las validaciones de cada `kind`.

## 4.5 Una actualización POST por dentro

La nota usa una incidencia ficticia y sirve para el estudio.

```http
POST /api/exemplo/cases/R-1234ABCD HTTP/1.1
Host: localhost:8080
Origin: http://localhost:8080
Content-Type: application/json
Cookie: case_session=<cookie omitido>

{"kind":"note","version":0,"text":"Aguardando componente para teste.","occurredOn":"2026-11-10"}
```

El controlador verifica sesión, origen, tipo y tamaño del cuerpo. El dominio valida campos, versión y fecha. La transacción guarda el evento e incrementa la versión. La respuesta devuelve el detalle actualizado. Un código inexistente devuelve un error. Utiliza datos sintéticos en pruebas de escritura.

## 4.6 Estados y diagnóstico

| Estado | Significado en el proyecto |
| --- | --- |
| `200` | La operación o consulta recibió respuesta |
| `202` | Trabajo aceptado para procesar |
| `400` | Entrada inválida u operación incompleta en el controlador de configuración |
| `401` | Sesión local ausente o vencida |
| `403` | Host, origen u operación rechazados |
| `404` | Ruta, incidencia o recurso no disponible |
| `409` | Conflicto de versión, fuentes modificadas o requisito de revisión |
| `413` | Cuerpo o paquete por encima del límite |
| `422` | Contexto o sugerencia no utilizable |
| `500` / `503` | Fallo interno o servicio de sugerencias no disponible |

El frontend comprueba `response.ok` porque `fetch` puede resolverse aun con un error HTTP. Un fallo de transporte suele rechazar la Promise.

## 4.7 Protecciones del navegador y servidor

- **Loopback:** el servidor local escucha en `127.0.0.1` sin exponer acceso directo a la LAN.
- **Host:** el controlador valida la dirección esperada de la solicitud.
- **Origin:** POST exige el origen exacto y el tipo de contenido previsto.
- **Cookies:** configuración usa `session` y la Central usa `case_session`. Son sesiones separadas.
- **HttpOnly y SameSite=Strict:** restringen el acceso a la cookie desde JavaScript y su envío entre sitios.
- **CSP:** limita scripts, conexiones, marcos y otras fuentes como capa adicional.
- **Archivos estáticos permitidos:** el servidor entrega recursos conocidos, con rutas arbitrarias fuera de ese alcance.

Son controles del panel local. La autenticación pública y el aislamiento frente a procesos de la misma cuenta de Windows requieren controles separados. La validación exacta de origen distingue `localhost` de `127.0.0.1`. Usa la URL documentada.

## 4.8 Aprender con DevTools

Empieza por la función `api` en `web/cases.js`. Con autorización para observar una pantalla local, abre **Network** y busca método, ruta, parámetros, estado, tipo y duración. **Initiator** indica qué función inició la solicitud.

Las solicitudes reales pueden incluir fuentes, cookies o datos de QR. Para compartir ejemplos, reproduce la estructura con datos ficticios. Estudia controladores y pruebas sintéticas y mantén privados los archivos HAR de producción.
