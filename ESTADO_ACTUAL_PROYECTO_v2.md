# Estado Actual del Proyecto — Almacén MVP

> Documento central de continuidad técnica y funcional para continuar el proyecto con Cursor, Antigravity o Codex.

## 1. Propósito y reglas generales

Almacén MVP es una aplicación web para gestionar movimientos de almacén y, posteriormente, controlar existencias de inventario.

Tecnologías actuales:
- HTML, CSS, JavaScript
- Firebase / Firestore
- Firebase Hosting
- Vite para desarrollo local
- Git / GitHub

Reglas:
- Construir primero un MVP funcional.
- Mantener arquitectura modular y sencilla.
- No sobreingenierizar.
- Implementar una HU o REF de forma controlada.
- Probar en localhost antes de desplegar.
- No modificar funcionalidades existentes sin necesidad.
- Las decisiones de negocio y diseño pertenecen al proyecto; la IA es apoyo técnico.

## 2. Módulo 1 — Control de movimientos

### Estado
Ya cuenta con:
- Registro de movimientos.
- Persistencia en Firestore.
- Sincronización en tiempo real mediante `onSnapshot`.
- Tabla de movimientos.
- Detalle mediante modal.
- Edición controlada.
- Registro de devoluciones.
- Acceso al Módulo 2.

Tipos considerados:
- Entrada
- Salida
- Transferencia
- Ajuste

Decisiones:
- Transferencia se conserva porque puede enviar material a otra ubicación, no necesariamente a otro almacén.
- Transferencia debe tener destino.
- Ajuste se considera una operación especial/administrativa, no una opción normal para cualquier usuario.

### HU / REF
- HU-003: persistencia y visualización — completada.
- HU-004: detalle del movimiento — completada.
- HU-006: edición controlada — implementada.
- REF-001: refactorización del modal con estados lectura/edición — implementada.

### Modal
Estados:
- lectura
- edición

Lectura:
- Detalle del movimiento
- Editar
- Registrar devolución cuando corresponda
- Cerrar

Edición:
- Guardar cambios
- Cancelar edición
- Cerrar
- No mostrar Registrar devolución ni Editar.

El cierre mediante X, Cerrar y overlay debe respetar cambios sin guardar. El scroll conserva la posición y cancelar restaura los datos.

### Edición
Producto no debe cambiarse mediante edición. Si el producto fue incorrecto, la decisión es crear un nuevo movimiento y posteriormente eliminar/cancelar el incorrecto según la funcionalidad que se defina.

Los demás campos permitidos pueden editarse según HU-006.

### Devoluciones
Regla prevista:
- Salida → devolución normal permitida.
- Transferencia → devolución normal permitida.
- Entrada → no mostrar devolución normal.
- Baja → no mostrar devolución normal.

Posteriormente habrá una posibilidad administrativa para casos excepcionales.

Una devolución debe conservar:
- fecha de devolución
- hora de devolución
- quién realizó la devolución

Estos datos se muestran en el detalle, no necesariamente en la tabla principal.

### Pendientes
- HU-007: cancelación controlada.
- HU-008: historial/auditoría.
- HU futura para formalizar transferencias y destino si se requiere.
- Corrección/normalización definitiva de cantidades.
- Refinamiento de devoluciones.
- Formato visual de fechas.
- Ajustes visuales menores.

## 3. Módulo 2 — Inventario

### Objetivo
Controlar existencias y permitir que las responsables visualicen el estado del inventario sin depender de revisiones manuales.

Visión futura:
Módulo 1 registra salida → inventario descuenta → se recalcula estado → responsables visualizan alertas.

La integración automática todavía NO está implementada.

### Tabla principal
- Código
- Producto
- Categoría
- Unidad
- Existencia actual
- Estado

Debe existir acceso desde Módulo 1.

### Selección y configuración
- Producto seleccionable desde la tabla.
- ⚙ visible pero deshabilitada sin selección.
- Al seleccionar producto, ⚙ se habilita.
- Al presionar ⚙ se abre el panel del producto seleccionado.
- No debe existir segundo selector dentro del panel.

Panel:
- Información general: Código, Producto, Categoría, Unidad, Existencia actual, Estado.
- Configuración: Stock mínimo, Stock crítico.
- Historial de uso: movimientos relacionados, solo consulta.

### Semáforo
Estados:
- 🟢 Normal
- 🟡 Bajo
- 🔴 Crítico
- ⚫ Agotado

Reglas:
- existencia = 0 → Agotado
- existencia > stock mínimo → Normal
- existencia <= stock mínimo y existencia > stock crítico → Bajo
- existencia <= stock crítico y existencia > 0 → Crítico

Cada producto tiene sus propios valores.

NO existe stock máximo todavía; el negocio aún no ha definido si lo necesita.

Regla:
`stockCritico <= stockMinimo`

Si stock crítico > stock mínimo:
- mostrar toast/burbuja temporal;
- no usar `alert()`;
- no permitir guardar;
- eliminar aviso al corregir;
- no generar múltiples avisos superpuestos.

Los valores 10, 15 y 5 usados en pruebas son únicamente datos temporales y nunca deben convertirse en valores fijos o predeterminados.

### Catálogo
Categorías iniciales:
- Herramienta
- Maquinaria
- Insumos

Unidades iniciales:
- Pieza
- Costal
- Cubeta
- Metro
- Litro

Debe poder ampliarse posteriormente.

### Códigos
Manuales:
- Herramienta → HER-001, HER-002...
- Maquinaria → MAQ-001, MAQ-002...
- Insumos → INS-001, INS-002...

El código debe ser único.

Importación Excel:
- conservar exactamente el código del archivo;
- no obligarlo al formato HER/MAQ/INS.

### Existencia
La existencia inicial se captura al crear el producto.

La existencia actual NO se edita directamente desde configuración.

Posteriormente se modificará mediante:
- Entrada
- Salida
- Devolución
- Transferencia
- Ajuste autorizado

## 4. Estado actual de Módulo 2.1

Ya existe la base visual:
- acceso desde Módulo 1;
- tabla;
- selección;
- ⚙ de configuración;
- panel de configuración;
- estructura preparada para Firestore.

La implementación de registro manual contempla:
- código
- nombre
- categoría
- unidad
- existencia inicial
- stock mínimo
- stock crítico

### Correcciones pendientes antes de cerrar Módulo 2.1
1. Mejorar visualmente el campo Stock crítico.
2. Validación dinámica: mostrar únicamente campos realmente faltantes.
3. Validar `stockCritico <= stockMinimo`.
4. Toast/burbuja temporal para stock inválido.
5. Deshabilitar Guardar mientras sea inválido.
6. Ordenar por `createdAt` descendente, mostrando nuevos primero.
7. Convertir configuración en modal/panel flotante con overlay.
8. Guardar configuración → cerrar automáticamente.
9. Guardar nuevo producto → limpiar formulario y mantenerlo abierto.
10. Comprobar persistencia real en Firestore desde localhost.
11. Ejecutar `npm run build`.

### Registro manual
Después de guardar:
- Firestore guarda.
- La tabla se actualiza en tiempo real.
- El formulario se limpia.
- Permanece abierto para registrar otro producto.
- El usuario lo cierra cuando termine.

Al guardar configuración:
- se guarda;
- se actualiza;
- el modal se cierra automáticamente.

## 5. Próximas etapas del Módulo 2

1. Módulo 2.1 — Catálogo / registro manual.
2. Módulo 2.2 — Importación Excel.
3. Módulo 2.3 — Actualización automática de existencias.
4. Módulo 2.4 — Alertas y semáforo.
5. Módulo 2.5 — Consumo y estadísticas.
6. Módulo 2.6 — Reportes.
7. Integración completa Módulo 1 ↔ Módulo 2.

No implementar etapas posteriores antes de cerrar la actual salvo dependencia necesaria.

## 6. Importación Excel — futuro

Debe permitir:
- importar Excel;
- validar;
- mostrar vista previa;
- mostrar errores;
- confirmar;
- agregar productos.

Los códigos provenientes de Excel se respetan.

Los duplicados deben detectarse antes de confirmar y no sobrescribirse automáticamente.

No está implementado todavía.

## 7. Búsqueda predictiva — idea futura

Nombre: **Búsqueda predictiva**.

Cuando se implemente:
- campo Producto del Módulo 1 consulta catálogo del Módulo 2;
- sugerencias mientras se escribe;
- sin distinguir mayúsculas/minúsculas;
- búsqueda por nombre y código;
- selección con mouse/teclado;
- texto editable;
- conservar `productoId` internamente al seleccionar;
- permitir texto libre si el producto no existe, según reglas futuras.

Implementarla durante la integración Módulo 1 ↔ Módulo 2, no ahora.

## 8. Futuras funciones del Módulo 2

- Reportes de consumo.
- Estadísticas.
- Alertas de bajo stock.
- Semáforo por producto.
- Historial de uso.
- Conteo físico.
- Ajustes administrativos.
- Reportes exportables.
- Visualización para responsables.

Stock mínimo y crítico son configuración por producto.

Stock máximo queda pendiente de definición del negocio.

## 9. Arquitectura

Separación:
- `firestore.js` → persistencia y operaciones Firestore.
- `ui.js` → DOM, renderizado y estados visuales.
- `app.js` → eventos y coordinación.

No colocar lógica de Firestore directamente en UI si la arquitectura existente ya la separa.

Firebase usa módulos ES/CDN oficiales cuando corresponde al despliegue sin bundler.

Vite es el entorno local.

Comandos:
```bash
npm run dev
npm run build
npm run deploy
```

Local:
`http://localhost:5173/`

No abrir `index.html` mediante doble clic para probar la aplicación dinámica.

## 10. Flujo de trabajo por jornada

Inicio:
1. Abrir terminal en la raíz de `Almacen-MVP`.
2. Ejecutar `npm run dev`.
3. Abrir `http://localhost:5173/`.
4. Verificar que cargue.
5. Revisar estado antes de modificar.

Durante:
- trabajar por HU/REF;
- usar prompts acotados;
- probar localhost;
- revisar Firestore cuando corresponda;
- no mezclar funcionalidades fuera del alcance.

Cierre:
1. Probar.
2. `npm run build`.
3. `git status`.
4. `git add .`
5. `git commit`.
6. `git push`.
7. Desplegar a Firebase cuando corresponda.

## 11. Uso de IA

El proyecto puede utilizar Cursor, Antigravity o Codex.

Ninguna IA es la fuente de verdad.

Fuentes principales:
- código del repositorio;
- documentación;
- Git;
- este archivo;
- decisiones funcionales confirmadas.

Antes de modificar código, la IA debe leer la documentación y este archivo.

No asumir que algo está implementado solo porque una IA lo afirma: comprobar código y/o pruebas.

## 12. Próxima tarea

Terminar y probar las correcciones de Módulo 2.1:
- validación dinámica;
- stock crítico <= stock mínimo;
- toast temporal;
- orden por fecha de creación;
- modal flotante;
- cierre automático al guardar configuración;
- formulario reutilizable para nuevos productos;
- persistencia;
- build.

Después cerrar Módulo 2.1 y continuar con la siguiente HU.

## 13. Decisiones que no deben perderse

- No inventar reglas de negocio.
- No asumir stock máximo.
- No permitir edición directa de existencia desde configuración.
- No hacer que todos los movimientos puedan devolverse.
- Transferencia puede tener destino distinto de otro almacén.
- Excel conserva su código original.
- Búsqueda predictiva queda para integración.
- Las decisiones de negocio las define el proyecto; la IA ayuda técnicamente.

## 14. Principio general de diseño y experiencia de usuario

La aplicación debe ser **intuitiva y ergonómica**.

Este principio aplica especialmente a las funcionalidades nuevas que se desarrollen a partir de este punto. **No implica rehacer, rediseñar ni refactorizar de forma general las funcionalidades ya implementadas**, salvo que exista un problema crítico que impida su funcionamiento o genere un riesgo importante.

Las nuevas funcionalidades deben priorizar:

- facilidad de aprendizaje;
- claridad visual;
- acciones fáciles de identificar;
- la menor cantidad razonable de pasos;
- evitar información o controles innecesarios;
- retroalimentación clara ante acciones, errores y cambios;
- consistencia visual y funcional con el sistema existente;
- reducir acciones repetitivas cuando sea posible;
- evitar interrupciones innecesarias del flujo de trabajo;
- considerar el uso frecuente del sistema durante jornadas de trabajo.

Antes de implementar una funcionalidad nueva, evaluar no solamente si funciona técnicamente, sino también si su interacción resulta **intuitiva, clara y ergonómica** para el usuario.

### Regla de compatibilidad con lo existente

Las decisiones de diseño anteriores continúan siendo válidas.

Una IA que trabaje sobre el proyecto **NO debe interpretar este principio como una instrucción para rehacer las interfaces existentes**.

Para funcionalidades ya implementadas:
- conservar su estructura y comportamiento salvo que exista una instrucción específica para modificarlos;
- no realizar refactorizaciones visuales generales;
- no cambiar componentes existentes solo por preferencia estética;
- no alterar funcionalidades que ya hayan sido probadas y aceptadas;
- cualquier mejora necesaria debe ser puntual, justificada y compatible con lo existente.

Para funcionalidades nuevas:
- aplicar desde su diseño inicial los principios de intuición, ergonomía y claridad descritos en esta sección;
- reutilizar los patrones visuales existentes cuando sean adecuados;
- evitar introducir patrones de interacción que contradigan el flujo actual sin una razón funcional clara.

**Prioridad:** estabilidad y compatibilidad del sistema existente primero; mejora de UX en funcionalidades nuevas después.

