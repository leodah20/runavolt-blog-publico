## Inicio de sesión, sesión y autorización

La **autenticación** identifica la cuenta. La **sesión** permite reconocerla en las siguientes solicitudes. La **autorización** decide si la cuenta puede realizar esa acción sobre esa incidencia. La **atribución** registra quién realizó la acción aceptada. Una cookie, una IP y un rol aportan información distinta.

```mermaid
flowchart LR
  R[Solicitud] --> S{Sesión válida?}
  S -->|No| N[Inicio de sesión o 401]
  S -->|Sí| P{Permiso para la acción?}
  P -->|No| D[403]
  P -->|Sí| A[Ejecutar y atribuir a la cuenta]
```

## Mínimo privilegio en la práctica

Un colaborador puede leer incidencias del equipo de atención y añadir una nota, con la administración de cuentas separada. La categoría pertenece al flujo de esa empresa ficticia. El servidor comprueba el permiso sobre la incidencia que se modifica. Ocultar un botón facilita la navegación, mientras que la autorización se aplica en el servidor.

La consola de Operaciones tiene su propio límite. Una sesión administrativa en la Central remota no habilita el acceso a esa consola desde el APK ni el túnel. El inventario, el tráfico y los datos de diagnóstico quedan fuera de la aplicación remota. La [documentación del panel privado](../docs/PAINEL-PRIVADO.md) describe la ruta de red privada.

## Registrar quién hizo qué sin capturar secretos

El perfil se obtiene de la sesión autenticada. La dirección observada ayuda a diagnosticar la conexión. Varias cuentas pueden compartir una IP de salida y una cuenta puede alternar entre Wi-Fi y 5G. Conserva solo el registro necesario para explicar la acción. Mantén contraseñas, cookies, tokens y contenido de incidencias fuera de los registros HTTP de aprendizaje.

Descarta las sesiones inválidas cuando corresponda y verifica cada acción. Las cookies de sesión y las comprobaciones de origen cubren controles distintos. Una sesión legítima sigue necesitando autorización. Consulta el [OWASP Top 10](https://owasp.org/projects/top-ten) para profundizar en autenticación y control de acceso.

## Ejercicio: prepara la matriz de pruebas

Usa una base ficticia y compara entrar sin sesión, guardar una nota con una cuenta de lectura y hacerlo con una cuenta autorizada. Prueba web y Android.

**Resultado esperado:** inicio de sesión o 401 sin sesión, rechazo sin escritura con una cuenta de lectura y nota guardada con autoría para la cuenta autorizada. La consola administrativa queda fuera de las rutas reenviadas en todos los casos.
