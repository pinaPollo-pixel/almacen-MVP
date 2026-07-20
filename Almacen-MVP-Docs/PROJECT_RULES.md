# PROJECT_RULES.md

# Bitácora Digital de Almacén - Reglas del Proyecto

## Objetivo

Desarrollar una aplicación web para digitalizar la bitácora de
movimientos del almacén de Memorial La Paz.

> **Este proyecto NO es un sistema de inventario.** Su propósito es
> registrar entradas, salidas, devoluciones y demás movimientos de
> materiales.

------------------------------------------------------------------------

# Filosofía

-   El software debe adaptarse al proceso real del almacén.
-   La simplicidad tiene prioridad sobre la complejidad.
-   Cada cambio debe ser escalable y mantenible.
-   Antes de implementar cualquier funcionalidad, leer este documento y
    la Especificación Funcional.

------------------------------------------------------------------------

# Tecnologías

-   HTML5
-   CSS3
-   JavaScript (ES Modules)
-   Firebase
-   Firestore
-   Firebase Hosting
-   Git
-   GitHub

No utilizar frameworks ni librerías externas sin autorización.

------------------------------------------------------------------------

# Arquitectura

## index.html

Contiene únicamente la estructura HTML.

## ui.js

Manipulación del DOM: - Leer formularios. - Mostrar mensajes. - Limpiar
formularios. - Mostrar/Ocultar componentes.

No contiene reglas de negocio.

## app.js

Controlador principal. Coordina la comunicación entre UI y Firestore.

## firestore.js

Comunicación exclusiva con Firestore.

## firebase.js

Inicialización y configuración de Firebase.

------------------------------------------------------------------------

# Convenciones

-   Todo el código en español.
-   Nombres descriptivos.
-   Funciones pequeñas.
-   Una responsabilidad por función.
-   Preferir async/await.
-   Manejar errores con try/catch.

------------------------------------------------------------------------

# Flujo de trabajo

1.  Leer PROJECT_RULES.md.
2.  Leer ESPECIFICACION_FUNCIONAL.md.
3.  Analizar el código existente.
4.  Implementar únicamente el alcance solicitado.
5.  No modificar funcionalidades fuera del alcance.
6.  Entregar resumen de cambios.

------------------------------------------------------------------------

# Restricciones

-   No crear archivos innecesarios.
-   No duplicar código.
-   No renombrar archivos sin autorización.
-   No cambiar la arquitectura.
-   No implementar funcionalidades futuras sin solicitud.

------------------------------------------------------------------------

# Metodología

Cada cambio corresponde a una Historia de Usuario.

Proceso:

1.  Definición.
2.  Implementación.
3.  Revisión.
4.  Pruebas.
5.  Commit.
6.  Push.
