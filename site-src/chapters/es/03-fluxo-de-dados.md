## Tres identidades que deben mantenerse separadas

Los mensajes, los archivos multimedia y las incidencias tienen identidades distintas. Una respuesta repetida puede aparecer una sola vez en el historial mientras se conservan los originales. Dos fotos con la misma descripción siguen siendo distintas. Vincular una fuente a una incidencia conserva el registro original. Consulta [Evidencias multimedia](11-evidencias-multimidia.md).

## 3.1 Del mensaje a la incidencia

Sigue los símbolos de [app.mjs](../src/app.mjs), [core.mjs](../src/core.mjs) y [assistant.mjs](../src/assistant/assistant.mjs):

1. `message_create` entrega al cliente un evento de mensaje.
2. `inScope` comprueba el grupo configurado, la pausa y el origen. Los mensajes enviados usan el destino (`to`) y los recibidos el origen (`from`).
3. `enqueue` ordena la captura. `capture` también comprueba el tiempo y las condiciones de recuperación.
4. `recordOf` normaliza el ID, la marca de tiempo, el mes de revisión, el texto limitado y el estado de revisión.
5. SQLite consulta el ID. Un registro existente solo se vuelve a capturar si quedan ciertos datos pendientes de completar.
6. El texto se cifra y guarda antes de intentar descargar los archivos.
7. Cuando corresponde, se recuperan el archivo multimedia y la respuesta citada. El registro recibe estados como `saved`, `failed`, `unavailable` o `too-large`.
8. En el flujo normal, el registro pasa por la recuperación persistente si está habilitada o directamente a `assistant.accept`.
9. El asistente distingue texto enviado, respuestas vinculadas, conversación irrelevante y posibles incidencias nuevas.
10. Las entradas pendientes se agrupan. El análisis local propone hechos textuales y vínculos.
11. La validación verifica fuentes y citas. La incidencia y los vínculos se guardan en una transacción.
12. Con autorización y dentro de los límites configurados, se envía una confirmación de registro o una pregunta. Las respuestas tienen su propia confirmación.

**La importación histórica sigue otro camino.** `importMonth` captura con `override=true` y archiva fuentes sin activar automáticamente el flujo de entrada nueva. El Historial permite organizar esas fuentes después.

## 3.2 Forma de un registro

Ejemplo simplificado y ficticio.

```json
{
  "id": "fonte-sintetica-1",
  "timestamp": 1793451600,
  "month": "2026-10",
  "text": "Ar-condicionado da sala de reunião aguardando visita.",
  "type": "chat",
  "fromMe": false,
  "hasMedia": false,
  "mediaState": "none",
  "review": "unreviewed"
}
```

La marca de tiempo pertenece a octubre en São Paulo y a noviembre en UTC. El código calcula `month` a partir de ese instante. El registro puede incorporar campos como `quotedId`, `mime` y el estado del archivo multimedia durante la captura.

## 3.3 Entidades y tablas

Los módulos definen el esquema en sus instrucciones `CREATE TABLE`. Consulta esas declaraciones para estudiarlo.

| Tabla | Función | Dónde se define |
| --- | --- | --- |
| `messages` | Metadatos indexables, contenido y archivos de las fuentes | `app.mjs` |
| `assistant_items` | Incidencias propuestas, hechos y estados | `assistant.mjs` |
| `assistant_inbox` | Entradas pendientes, procesadas, respuestas o descartadas | `assistant.mjs` |
| `assistant_links` | ID de mensaje a incidencia | `assistant.mjs` |
| `assistant_receipts` | Registro de confirmaciones de respuestas | `receipts.mjs` |
| `recovery_meta` | Configuración, punto de control y datos de recuperación | `recovery.mjs` |
| `recovery_jobs` | Trabajos persistentes, estado y próximo intento | `recovery.mjs` |
| `case_profiles` | Contexto humano, versión, eventos y tareas | `board.mjs` |
| `monthly_closings` | Revisiones y ajustes por mes | `closing.mjs` |

Las fuentes y las correcciones humanas se guardan por separado. `CaseBoard.detail` combina ambas para mostrar el contexto. Un dato confirmado puede prevalecer en la vista y el original sigue disponible.

Documentación anterior menciona `collection_notices`. El código inspeccionado no crea esa tabla. Los módulos anteriores describen el esquema vigente. Una base existente puede conservar estructuras históricas.

## 3.4 Consultas parametrizadas, índices y transacciones

```sql
-- Exemplo de consulta presente no desenho do sistema.
SELECT id, payload FROM messages WHERE month = ? ORDER BY ts LIMIT 500;
```

El controlador suministra el valor de `?` por separado de la instrucción SQL. El índice `month_ts` ayuda a consultar por mes y orden temporal.

Una transacción usa `BEGIN IMMEDIATE`, `COMMIT` y `ROLLBACK` para mantener cambios coherentes. Crear una incidencia y marcar sus fuentes como procesadas son operaciones relacionadas. Si falla una, la reversión evita un cambio parcial.

SQLite usa WAL. Las lecturas y escrituras conviven con menos interferencia, aunque los escritores siguen compitiendo por acceso exclusivo. Copiar solo el archivo principal mientras hay escrituras no verifica una copia coherente.

## 3.5 Cifrado del contenido

`seal` y `open`, en `core.mjs`, usan AES-256-GCM.

```text
armazenado = IV de 12 bytes + conteúdo cifrado + tag de autenticação de 16 bytes
```

Los datos asociados autenticados (AAD) vinculan el cifrado a su contexto, como el ID de origen. Node.js y Python deben usar el mismo algoritmo, formato binario y AAD.

Una credencial de Windows específica guarda la clave y `vault.py` la consulta dentro del flujo previsto. Los metadatos del índice, como ID, mes, marcas de tiempo y algunos estados, siguen siendo legibles. El cifrado protege contenidos seleccionados.

## 3.6 Colas y modos de fallo

| Mecanismo | Función | ¿Sobrevive al reinicio? |
| --- | --- | --- |
| Promise de `enqueue` | Ordena la captura en el proceso | No |
| `recovery_jobs` | Reanuda la entrega de fuentes archivadas al asistente | Sí |
| `assistant_inbox` | Guarda el análisis pendiente | Sí |

`RecoveryQueue` recorre `pending → processing → done`. Al iniciar, `processing` vuelve a `pending` porque el proceso anterior pudo detenerse antes de completar el trabajo. Los fallos reciben un intento posterior. Los ID únicos evitan insertar el mismo trabajo varias veces.

La ventana de recuperación se solapa con la anterior para encontrar eventos cercanos al límite. Esto exige deduplicar. La disponibilidad del historial depende de las fuentes autorizadas y de la ventana de recuperación.

Un envío puede haberse entregado antes de que una caída impida confirmarlo localmente. `delivery-uncertain` conserva esa incertidumbre. Reintentar a ciegas puede duplicar mensajes aunque el estado local sea persistente.

## 3.7 Edición humana y conflicto de versiones

`CaseBoard.change` exige la versión que leyó el formulario.

```text
Janela A lê versão 3 ── salva ──> versão 4
Janela B leu versão 3 ─ tenta salvar ─> HTTP 409; precisa recarregar
```

Es concurrencia optimista. El evento conserva cuándo se guardó el cambio. Si se proporciona `occurredOn`, identifica el día del hecho. Actualizar el perfil no envía un mensaje externo.

## 3.8 Del seguimiento al cierre

`MonthlyClosing` reúne candidatos, revisión de fuentes, adjuntos seleccionados, decisiones de inclusión, redacción y tareas preventivas. La huella `stamp` resume el estado relevante. Si cambian las fuentes o el perfil, la revisión anterior queda obsoleta.

- Confirmar las fuentes y aprobar la redacción son pasos separados.
- El paquete de contexto exporta las fuentes revisadas y los adjuntos seleccionados en TXT/ZIP.
- Una huella detecta cambios entre preparar el paquete y descargarlo.
- El borrador imprimible se habilita al completar las comprobaciones requeridas.
- Las fechas de servicio requieren evidencia y se conserva cualquier archivo final ya entregado.

**Ejercicio:** prepara una columna para la fuente, otra para la sugerencia automática y otra para la confirmación humana. Distribuye los campos de `CaseBoard.detail`.
