# Historial de cambios

## 2.1.0 · Diciembre 2026

Menú oficial de **Tito Restaurant · Comida al carbón**.

- Carta real con sus precios: hamburguesas al carbón, especialidades, asados, antojitos, alitas, limonadas, bebidas y porciones extra. Cada sección muestra lo que incluye.
- Tamaños por producto: las limonadas se venden en **vaso o jarra**, cada uno con su precio.
- Alitas: sabores incluidos según la porción, **sabor adicional** con recargo y **promoción de martes y jueves** (50 % más de alitas). Cocina ve la cantidad real a preparar.
- Logo y fotos del restaurante en la web, el menú QR y el sistema.
- Menú QR rediseñado como la carta impresa: portada con logo, fotos por sección, tabla de promo y botones de vaso/jarra.
- Las bases de datos existentes se actualizan solas al nuevo menú al iniciar el servidor (lo que ya tenía ventas queda oculto para conservar el historial).
- Para la nube: variables `TITO_ADMIN_CLAVE` (clave inicial del admin) y `TITO_DATOS` (carpeta de datos en un disco permanente).

## 2.0.0 · Diciembre 2026

Reestructuración completa del sistema bajo un solo nombre: **TITO BURGER · Sistema MarketPOS**.

### Nuevo
- Base de datos SQLite en el servidor: pedidos, mesas, ventas e inventario se comparten entre todos los dispositivos (antes parte de los datos vivía solo en el navegador de cada equipo).
- Ingreso del personal con contraseñas cifradas en el servidor, roles (administrador, cajero, mesero, cocina) y cambio de contraseña obligatorio en el primer ingreso.
- Cobro por cuenta de mesa: varios pedidos de una misma mesa se cobran juntos.
- Registro de cada venta con número correlativo, método de pago, descuento, IVA incluido y datos del cliente.
- Comprobante de 80 mm listo para imprimir.
- Seguimiento del pedido para el cliente desde el menú QR.
- Administración: productos con foto, precios y disponibilidad; personal; datos del negocio; códigos QR por mesa; respaldo.
- Inventario conectado a las ventas (se descuenta al cobrar y se devuelve al anular).
- Reportes por período con exportación a Excel desde el servidor.
- Copia de seguridad automática diaria.

### Cambiado
- Diseño unificado en todas las pantallas: una sola hoja de estilos, una tipografía, iconos propios en lugar de emojis.
- La web pública y el menú QR comparten el mismo menú que la caja (antes había tres copias distintas).
- Las fotos se sirven desde el propio sistema y funcionan sin internet.

### Corregido
- El servidor anterior permitía descargar cualquier archivo de la carpeta (incluidos `server.py`, los JSON de pedidos y `.git`).
- Enlaces rotos a `reportes.html` y `admin.html`.
- Las contraseñas estaban escritas en el código de la página de ingreso.
- Los precios de los pedidos ahora los calcula el servidor.
- El número de factura era aleatorio y podía repetirse.

### Eliminado
- `CHANGELOG.md` y `LICENSE.md` anteriores, que pertenecían a otro proyecto (PocketBase).
- Dependencias externas: Chart.js, ExcelJS, Leaflet, EmailJS y fotos alojadas en Unsplash.
