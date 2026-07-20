# ESPECIFICACION_FUNCIONAL.md

# Especificación Funcional v1.0

## Bitácora Digital de Almacén

## Objetivo

Digitalizar el registro físico de movimientos del almacén de Memorial La
Paz.

El sistema registrará movimientos, no controlará inventarios.

------------------------------------------------------------------------

# Roles

## Encargado de almacén

Usuarios autenticados.

Responsabilidades:

-   Registrar movimientos.
-   Registrar devoluciones.
-   Registrar entradas.
-   Consultar historial.
-   Generar reportes (futuro).

El campo **registradoPor** se obtendrá automáticamente mediante el
login.

## Trabajador

No utiliza el sistema.

Solo participa como persona que recibe o devuelve materiales.

------------------------------------------------------------------------

# Flujo del negocio

1.  El encargado inicia sesión.
2.  Selecciona el trabajador.
3.  Si el trabajador no existe, selecciona "Otro..." y captura el
    nombre.
4.  Captura producto.
5.  Captura cantidad.
6.  Selecciona unidad.
7.  Selecciona tipo de movimiento.
8.  Describe el uso del material.
9.  Agrega observaciones (opcional).
10. Guarda el movimiento.

------------------------------------------------------------------------

# Modelo de datos

``` javascript
{
  fecha,
  hora,
  registradoPor,
  trabajador,
  producto,
  cantidad,
  unidad,
  movimiento,
  estado,
  usoMaterial,
  observaciones,
  fechaDevolucion,
  horaDevolucion,
  firmaTrabajador,
  creadoEn
}
```

------------------------------------------------------------------------

# Catálogo de movimientos

-   Entrada
-   Salida
-   Devolución
-   Transferencia
-   Ajuste
-   Baja

------------------------------------------------------------------------

# Catálogo de unidades

-   Pieza
-   Litro
-   Mililitro
-   Metro
-   Kilogramo
-   Caja
-   Cubeta
-   Costal
-   Paquete
-   Rollo
-   Otro

------------------------------------------------------------------------

# Estado

-   Registrado
-   Pendiente de devolución
-   Devuelto
-   Cancelado

------------------------------------------------------------------------

# Funcionalidades MVP

-   Registrar movimientos.
-   Buscar movimientos.
-   Registrar devoluciones.
-   Historial.
-   Cierre diario.
-   Cierre semanal.

------------------------------------------------------------------------

# Funcionalidades futuras

-   Login con Firebase Authentication.
-   Firma electrónica.
-   Reportes PDF.
-   Administración de usuarios.
-   Administración de trabajadores.
-   Administración de productos.
-   Dashboard.
-   Indicadores.
-   Control de inventario (versión futura, fuera del MVP).

------------------------------------------------------------------------

# Criterios de diseño

-   Interfaz simple.
-   Responsive.
-   Fácil de usar con mouse o pantalla táctil.
-   Basada en el flujo real del almacén.

------------------------------------------------------------------------

# Roadmap

-   HU-001 Configuración del proyecto.
-   HU-002 Formulario de movimientos.
-   HU-003 Guardado en Firestore.
-   HU-004 Historial.
-   HU-005 Devoluciones.
-   HU-006 Búsqueda.
-   HU-007 Cierre diario.
-   HU-008 Cierre semanal.
-   HU-009 Login.
-   HU-010 Firmas electrónicas.
