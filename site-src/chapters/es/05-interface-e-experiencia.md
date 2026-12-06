## Qué distinguir en la interfaz actual

El contexto de la incidencia y el de una foto son distintos. En Evidencias, una nota puede describir un adjunto manteniendo la descripción y el origen. En el formulario de Contexto, las sugerencias proceden de los registros y requieren aceptación humana. El tema oscuro y el diseño adaptable también deben funcionar en WebView. Consulta [Evidencias](11-evidencias-multimidia.md).

## 5.1 Componentes de la interfaz

| Pantalla | Estructura | Comportamiento | Estilo |
| --- | --- | --- | --- |
| Configuración | `web/setup.html` | `web/setup.js` | `web/setup.css` |
| Central | `web/cases.html` | `web/cases.js` | `web/cases.css` |
| Historial | `web/history.html` | `web/history.js` | Hojas enlazadas desde el HTML |
| Cierre | `web/closing.html` | `web/closing.js` | `web/closing.css` |
| Borrador | `web/draft.html` | `web/draft.js` | `web/draft.css` |

El servidor entrega los archivos directamente. El JavaScript usa el DOM sin React ni Vue en este código. El DOM es la representación en memoria de los elementos HTML. Cambiar un nodo cambia la pantalla.

## 5.2 Cinco pasos para leer la Central

Abre [cases.js](../web/cases.js) y sigue estos pasos:

1. **Funciones auxiliares:** `$` encuentra elementos por ID, `node` crea elementos y `button` asocia acciones.
2. **Estado:** `model`, `selected`, `detail`, `tab` y `contextDirty` guardan el estado actual de la interfaz.
3. **Red:** la función agrega la ruta de la API, limita la espera y convierte fallos HTTP en excepciones. Los ejemplos públicos usan rutas ficticias.
4. **Renderizado:** `renderList` y `renderDetail` representan el estado mediante elementos.
5. **Interacción:** los eventos cambian filtros, abren incidencias o envían acciones. La respuesta actualiza la vista.

### Estado local y estado de base de datos

Escribir cambia el formulario. Guardar persiste el cambio que acepta el servidor. Cerrar antes de guardar puede descartar lo escrito.

Aceptar una sugerencia con Tab solo rellena el campo. Guardar registra la confirmación humana.

## 5.3 Una actualización desde el clic hasta la escritura

```text
clique “Registrar atualização”
  → formulário de nota
  → coleta dos campos e da versão lida
  → POST JSON
  → validação HTTP
  → CaseBoard.change
  → transação SQLite e incremento da versão
  → detalhe atualizado em JSON
  → renderização
```

La validación del formulario orienta. El servidor toma la decisión final porque también puede recibir solicitudes sin pasar por la interfaz.

`listRequest` y `detailRequest` controlan respuestas asíncronas. Si la persona cambia de selección rápidamente, una respuesta anterior no debe sustituir el detalle actual. El orden de llegada importa incluso para un solo usuario.

## 5.4 Representar texto de forma segura

La función `node` usa `textContent`. Un mensaje que contiene `<script>` se muestra como texto. `innerHTML` interpreta marcado y requiere más cuidado con entradas no confiables.

Las restricciones CSP de `src/cases/http.mjs` llegan al navegador mediante encabezados. El renderizado seguro y los encabezados restrictivos se complementan.

## 5.5 Decisiones de interfaz que reflejan el trabajo

- **Fecha de registro** y **fecha del servicio** tienen etiquetas separadas.
- Un **lugar sugerido** requiere confirmación.
- **Falta de contexto** y **trabajo en curso** describen situaciones distintas.
- **Evidencias** reúne adjuntos y vínculos a fuentes.
- **Más acciones** agrupa operaciones ocasionales y deja visible la acción principal.
- **Archivar** conserva las fuentes y permite restaurar cuando corresponde. La unión de duplicados tiene un registro propio.

Estas decisiones muestran reglas del producto. El diseño visual debe distinguir fechas, etapas y confirmaciones.

## 5.6 Historial y cierre

Abrir un archivo en el Historial no lo vincula a una incidencia. Elegir una fuente, seleccionar una incidencia, crear una nueva e ignorar una fuente son acciones distintas. La cercanía temporal puede sugerir contexto. El vínculo requiere confirmación.

Durante el cierre:

1. Revisa fuentes y adjuntos en **Pendientes de revisión**.
2. Confirma para llevar el elemento a **Revisados** y avanzar en la cola.
3. Extrae contexto y archivos para su uso manual.
4. La emisión opcional del borrador añade decisiones, redacción y comprobaciones de impresión.
5. Si cambian las fuentes, revisa de nuevo.

`web/draft.js` muestra un borrador que el navegador puede imprimir o guardar como PDF. La generación de DOCX y la aprobación de la redacción son operaciones distintas.

## 5.7 Accesibilidad y adaptación en el código

Busca elementos `button` nativos, el foco tras una acción, `aria-pressed`, avisos y estilos para pantallas estrechas. La navegación por teclado y los estados escritos hacen la herramienta más fácil de usar.

**Ejercicio:** decide qué debe persistir tras recargar y qué puede quedarse durante la interacción, como la pestaña activa o un filtro. Compara tus decisiones con los archivos de la interfaz.

### Una identidad en superficies distintas

En Campo Orbital, el color de acento indica foco, selección o acción. La cola prioriza comparar incidencias. El índice del blog usa números, títulos y descripciones para orientar la lectura. Android muestra la misma interfaz web, con apertura y mensaje de conexión nativos.

El movimiento breve refuerza el estado. Con `prefers-reduced-motion`, la entrada del blog es estática y conserva el contenido. En el índice, usa Tab, filtra un artículo y comprueba que el foco siga visible en un ancho móvil.
