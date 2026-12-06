## Tres señales distintas

| Señal | Prueba | Qué sigue sin verificar |
| --- | --- | --- |
| El servicio responde | Proceso y señal local reciente | Que se hayan vaciado todas las colas |
| Ollama y modelo disponibles | El modelo figura en el catálogo sin inferencia | Que el análisis interprete cada caso correctamente |
| Copia verificada | Integridad de la copia hecha en condiciones coherentes | Que sea posible restaurar y abrir las evidencias |

El [catálogo de modelos de Ollama](https://docs.ollama.com/api/tags) no requiere generar texto. Usa un análisis sintético separado y bajo demanda para comprobar la inferencia. Mide por separado la latencia y la calidad de la extracción.

## Ensayo de restauración con datos ficticios

1. Prepara una base desechable con una incidencia, una actualización y una evidencia ficticias. Usa claves exclusivas del laboratorio.
2. Haz una copia coherente con un mecanismo que entienda SQLite. En modo WAL, copiar solo el archivo principal mientras se escribe puede omitir cambios recientes.
3. Restaura en una carpeta aislada. Comprueba la integridad, los recuentos, los vínculos y la apertura de un archivo multimedia. Mantén el ensayo separado del colector y la base activos.
4. Registra hora, resultado y alcance. Un ensayo de laboratorio acredita ese resultado. La programación en producción y la recuperación de una copia real requieren evidencias propias.

La [documentación del WAL de SQLite](https://www.sqlite.org/wal.html) explica el archivo principal, el estado de escritura y los puntos de comprobación. El [capítulo sobre persistencia](03-fluxo-de-dados.md) explica el papel de las columnas sin cifrar y las claves en la recuperación.

## Qué hace falta para operar sin depender del ordenador

GitHub Pages aloja la documentación. Una máquina virtual de laboratorio puede servir para probar la arquitectura de CPU, el navegador y la sesión del colector, SQLite, archivos, rendimiento del modelo y coste medido con datos inventados. Antes de decidir sobre producción, verifica volumen persistente, restauración, control de acceso, custodia de claves, privacidad, monitoreo y retorno. Identifica quién puede recuperar cada secreto con autorización.

## Ejercicio: copia en verde, sin evidencia de restauración

Se creó un archivo hoy, pero no hay informe de recuperación. ¿Qué estado presentarías?

**Resultado esperado:** copia reciente, restauración sin verificar. Planifica un ensayo aislado y deja el entorno activo fuera de la prueba.
