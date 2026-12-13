# Tito Restaurant · Sistema MarketPOS

Sistema de punto de venta para restaurante: **caja, meseros, cocina, menú QR, pedidos en línea, inventario y reportes**, conectados en tiempo real a través de la red del local.

Funciona en una computadora del restaurante (el *servidor*). Los demás equipos —la tablet de cocina, los celulares de los meseros y el celular de los clientes— solo necesitan un navegador y estar conectados al mismo WiFi.

---

## Qué incluye

| Pantalla | Dirección | Quién la usa |
|---|---|---|
| Web del restaurante | `/` | Clientes |
| Menú QR y pedidos en línea | `/menu` · `/menu?mesa=3` · `/menu?tipo=delivery` | Clientes |
| Seguimiento del pedido | `/seguimiento/<código>` (se abre solo al pedir) | Clientes |
| Ingreso del personal | `/login` | Todo el personal |
| Caja | `/caja` | Administrador, cajero |
| Mesas (toma de pedidos) | `/mesero` | Administrador, cajero, mesero |
| Cocina | `/cocina` | Administrador, cajero, cocina |
| Inventario | `/inventario` | Administrador, cajero |
| Reportes | `/reportes` | Administrador (el cajero ve el cierre del día desde Caja) |
| Administración | `/admin` | Administrador |

**Flujo de un pedido**

1. El pedido entra por caja, por el celular del mesero o por el menú QR de la mesa.
2. Aparece al instante en **Cocina** con sonido y temporizador. Se marca en rojo si pasa el tiempo límite.
3. Cocina lo avanza: *Nuevo → Preparando → Listo*. El mesero ve qué mesas tienen pedidos listos.
4. En **Caja → Por cobrar** se cobra la cuenta completa de la mesa (todos sus pedidos juntos): efectivo con cálculo de cambio, tarjeta o transferencia, con descuento opcional.
5. Se imprime el comprobante (80 mm), se descuenta el inventario y la venta queda en **Reportes**.

---

## Instalación (una sola vez)

Necesitas **Python 3.9 o superior** en la computadora que hará de servidor ([python.org](https://www.python.org/downloads/) → al instalar en Windows marca *Add Python to PATH*).

```bash
cd TitoBurger
pip install -r requirements.txt
```

## Iniciar el sistema

- **Windows:** doble clic en `iniciar.bat`.
- **Cualquier sistema:** `python server.py`

La consola mostrará algo así:

```
  En esta computadora:  http://localhost:5000
  En la red del local:  http://192.168.1.20:5000
  Personal:             http://192.168.1.20:5000/login
```

Abre la dirección *de la red del local* en la tablet de cocina y en los celulares de los meseros.

> Si Windows pregunta si permite el acceso a la red, elige **Redes privadas → Permitir**. Si los celulares no abren la página, revisa que estén en el mismo WiFi y que el firewall permita el puerto 5000.

Conviene darle a la computadora servidor una **IP fija** en el router; así los códigos QR impresos no cambian.

## Primer ingreso

En el primer arranque el sistema crea el usuario **`admin`** con una contraseña temporal que aparece en la consola y en `datos/CLAVE_INICIAL_ADMIN.txt`. Al entrar te pedirá crear tu propia contraseña y ese archivo se borra solo.

Luego, en **Administración**:

1. **Negocio:** nombre, dirección, teléfono, WhatsApp, horario, RUC, IVA, número de mesas y sabores de alitas.
2. **Personal:** crea un usuario para cada persona (cajero, mesero, cocina). Cada uno elige su contraseña en su primer ingreso.
3. **Productos:** revisa precios, sube fotos y activa el *control de inventario* en lo que quieras contar (bebidas, cortes…).
4. **Códigos QR:** imprime un código por mesa.

---

## Publicarlo en internet (Render u otro)

Configura estas variables de entorno en el servicio:

| Variable | Para qué sirve |
|---|---|
| `TITO_ADMIN_CLAVE` | Contraseña del usuario `admin` cuando se crea la base de datos (mínimo 8 caracteres). Así no tienes que buscarla en los logs. |
| `TITO_DATOS` | Carpeta donde se guarda la base de datos. Apúntala a un **disco permanente** (por ejemplo `/var/data`); si no, el plan gratuito borra las ventas en cada reinicio. |
| `PYTHONUNBUFFERED` | Ponla en `1` para que los mensajes del servidor salgan al instante en los logs. |

Comando de inicio: `python server.py` (el servidor usa el puerto que indique la variable `PORT`).

## Instalar como app en celulares y PC

Cada pantalla se puede instalar como una app con su propio ícono:

| App | Se instala desde | Para quién |
|---|---|---|
| Tito Mesero | `/mesero` | Celular de cada mesero |
| Tito Cocina | `/cocina` | Tablet o pantalla de cocina |
| Tito Caja | `/panel` | Computadora de caja / administrador |
| Tito Restaurant | `/menu` | Clientes |

- **Android (Chrome):** abre la pantalla y toca **Instalar** (o menú ⋮ → *Instalar app*).
- **iPhone (Safari):** botón Compartir → *Agregar a inicio*.
- **PC (Chrome o Edge):** ícono de instalar en la barra de direcciones.

La instalación completa necesita una dirección **https** (por ejemplo la de Render). Con la dirección del WiFi del local (`http://192.168…`) el teléfono crea un acceso directo que igual abre el sistema.

## Seguridad

- Las contraseñas se guardan **cifradas** (hash) en la base de datos. Nunca están en el código de las páginas.
- Cada rol solo ve sus pantallas, y el servidor también lo verifica en cada acción.
- Los precios de los pedidos se calculan **en el servidor**: un cliente no puede cambiar un precio desde su celular.
- El servidor solo publica las páginas y la carpeta `static/`. La base de datos y el código no se pueden descargar desde el navegador.
- Bloqueo temporal tras varios intentos de ingreso fallidos y límite de pedidos seguidos desde el menú público.

## Copias de seguridad

- Automáticas: una copia diaria en `datos/respaldos/` (se guardan las últimas 14).
- Manual: **Administración → Respaldo → Descargar copia ahora**. Guárdala en un USB o en la nube.
- Para restaurar: detén el servidor, reemplaza `datos/tito.db` por la copia y vuelve a iniciar.

## Comprobante e impuestos

El comprobante que imprime el sistema es un **documento interno de venta**. Los precios se registran con el IVA incluido (configurable en *Negocio*) y el comprobante muestra la base imponible y el IVA por separado.

Para emitir **facturas electrónicas autorizadas por el SRI** se necesita un servicio de facturación electrónica (firma electrónica y envío al SRI). El sistema ya guarda nombre, cédula/RUC, correo y dirección del cliente para facilitar esa integración en el futuro.

---

## Estructura del proyecto

```
TitoBurger/
├── server.py            Servidor y API (Flask + SQLite)
├── requirements.txt     Dependencias de Python
├── iniciar.bat          Arranque con doble clic en Windows
├── paginas/             Pantallas (HTML)
│   ├── inicio.html      Web pública
│   ├── menu.html        Menú QR y pedidos en línea
│   ├── login.html
│   ├── caja.html
│   ├── mesero.html
│   ├── cocina.html
│   ├── inventario.html
│   ├── reportes.html
│   ├── admin.html
│   └── ticket.html      Comprobante para imprimir (80 mm)
├── static/
│   ├── css/tito.css     Sistema de diseño (una sola hoja para todo)
│   ├── js/tito.js       Utilidades compartidas: API, iconos, carrito, modales
│   └── img/             Logo, fotos del sitio y de productos
└── datos/               Se crea solo: base de datos, respaldos y clave de sesión (no subir a GitHub)
```

## API (resumen)

| Método | Ruta | Uso |
|---|---|---|
| `POST` | `/api/login` · `/api/logout` | Sesión |
| `GET` | `/api/menu` | Menú público |
| `POST` | `/api/publico/pedidos` | Pedido desde el menú QR o la web |
| `GET` | `/api/publico/pedidos/<token>` | Seguimiento del cliente |
| `GET` `POST` | `/api/pedidos` | Pedidos activos / nuevo pedido |
| `PATCH` | `/api/pedidos/<id>` | Cambiar estado |
| `POST` | `/api/pedidos/<id>/cancelar` | Cancelar con motivo |
| `GET` | `/api/mesas` | Estado de las mesas y sus cuentas |
| `POST` | `/api/ventas` | Cobrar |
| `POST` | `/api/ventas/<id>/anular` | Anular venta (admin) |
| `GET` | `/api/reportes` · `/api/reportes/excel` | Reportes |
| `GET` `POST` | `/api/inventario` · `/api/inventario/movimientos` | Inventario |
| | `/api/productos` · `/api/usuarios` · `/api/ajustes` · `/api/qr` · `/api/respaldo` | Administración |

## Tecnologías

Python · Flask · SQLite · HTML, CSS y JavaScript sin frameworks. Funciona sin internet dentro del local (las tipografías se descargan si hay conexión; si no, se usan las del sistema).
