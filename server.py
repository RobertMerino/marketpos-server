"""
TITO BURGER · Sistema MarketPOS
Servidor del punto de venta: caja, meseros, cocina, menú QR, inventario y reportes.

Ejecutar:   python server.py
Abrir:      http://localhost:5000          (web pública)
            http://localhost:5000/login    (personal)
"""
import io
import json
import os
import secrets
import shutil
import socket
import sqlite3
import time
from datetime import datetime, date, timedelta
from functools import wraps

from flask import (Flask, abort, g, jsonify, redirect, request, send_file,
                   send_from_directory, session)
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("TITO_DATOS") or os.path.join(BASE, "datos")
DB_PATH = os.path.join(DATA, "tito.db")
PAGES = os.path.join(BASE, "paginas")
STATIC = os.path.join(BASE, "static")
UPLOADS = os.path.join(STATIC, "img", "productos")
PORT = int(os.environ.get("PORT", 5000))
try:  # zona horaria del local; cámbiala con la variable TITO_ZONA si hace falta
    from zoneinfo import ZoneInfo
    ZONA = ZoneInfo(os.environ.get("TITO_ZONA", "America/Guayaquil"))
except Exception:  # sin datos de zonas (instala tzdata): se usa la hora del equipo
    ZONA = None

os.makedirs(DATA, exist_ok=True)


def _secret_key():
    path = os.path.join(DATA, ".secret_key")
    if not os.path.exists(path):
        with open(path, "w") as f:
            f.write(secrets.token_hex(32))
    with open(path) as f:
        return f.read().strip()


app = Flask(__name__, static_folder=STATIC, static_url_path="/static")
app.config.update(
    SECRET_KEY=_secret_key(),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    PERMANENT_SESSION_LIFETIME=timedelta(hours=14),
    MAX_CONTENT_LENGTH=4 * 1024 * 1024,
    JSON_AS_ASCII=False,
)

ROLES = {"admin": "Administrador", "cajero": "Cajero", "cocina": "Cocina", "mesero": "Mesero"}
CATEGORIAS = [
    # id, nombre, lo que incluye (sale en el menú)
    ("hamburguesas", "Hamburguesas al carbón", "Todas las hamburguesas incluyen papas fritas."),
    ("especialidades", "Especialidades", "Incluyen chimichurri, ensalada y papas fritas."),
    ("asados", "Asados", "Incluyen chorizo parrillero, chimichurri, ensalada y papas fritas."),
    ("antojitos", "Antojitos", ""),
    ("alitas", "Alitas", "Incluyen papas fritas, zanahoria y apio."),
    ("limonadas", "Limonadas", "Naturales y refrescantes."),
    ("bebidas", "Bebidas", "Para acompañar tu comida."),
    ("extras", "Porciones extra", "El complemento perfecto."),
]
CAT_NOMBRE = {c: n for c, n, _ in CATEGORIAS}
CAT_KEYS = set(CAT_NOMBRE)
TIPOS = {"mesa": "Mesa", "llevar": "Para llevar", "delivery": "Delivery"}
METODOS = {"efectivo": "Efectivo", "tarjeta": "Tarjeta", "transferencia": "Transferencia"}
ESTADOS = ["nuevo", "preparando", "listo", "entregado", "cancelado"]

AJUSTES_INICIALES = {
    "nombre": "Tito Restaurant",
    "eslogan": "Comida al carbón",
    "direccion": "Av. Principal y Calle Central, Ambato",
    "telefono": "099 999 9999",
    "whatsapp": "593999999999",
    "horario": "Martes a domingo · 17:00 a 23:00",
    "ruc": "",
    "iva": "15",
    "mesas": "8",
    "limite_cocina_min": "15",
    "sabores": "BBQ, BBQ picante, Miel y mostaza, Parmesano, Maracuyá",
    "precio_sabor_extra": "1.50",
    "dias_promo_alitas": "2,4",
    "pie_ticket": "¡Gracias por tu visita! Documento sin validez tributaria.",
    "menu_publico_activo": "1",
}

# --------------------------------------------------------------------------- #
#  Base de datos
# --------------------------------------------------------------------------- #

SCHEMA = """
CREATE TABLE IF NOT EXISTS usuarios(
  id INTEGER PRIMARY KEY, usuario TEXT UNIQUE NOT NULL, nombre TEXT NOT NULL,
  rol TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER DEFAULT 1,
  cambiar_clave INTEGER DEFAULT 0, creado TEXT);
CREATE TABLE IF NOT EXISTS productos(
  id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, descripcion TEXT DEFAULT '',
  precio REAL NOT NULL, categoria TEXT NOT NULL, imagen TEXT DEFAULT '',
  activo INTEGER DEFAULT 1, orden INTEGER DEFAULT 0,
  piezas INTEGER DEFAULT 0, sabores_min INTEGER DEFAULT 0, sabores_max INTEGER DEFAULT 0,
  control_stock INTEGER DEFAULT 0, stock REAL DEFAULT 0, stock_minimo REAL DEFAULT 0,
  variantes TEXT DEFAULT '', piezas_promo INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS pedidos(
  id INTEGER PRIMARY KEY, numero INTEGER, token TEXT, creado TEXT NOT NULL,
  tipo TEXT NOT NULL, mesa INTEGER, fuente TEXT NOT NULL,
  cliente_nombre TEXT DEFAULT '', telefono TEXT DEFAULT '', direccion TEXT DEFAULT '',
  ubicacion TEXT DEFAULT '', notas TEXT DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'nuevo', total REAL NOT NULL DEFAULT 0,
  preparando_en TEXT, listo_en TEXT, entregado_en TEXT,
  cancelado_motivo TEXT DEFAULT '', venta_id INTEGER, usuario_id INTEGER);
CREATE TABLE IF NOT EXISTS pedido_items(
  id INTEGER PRIMARY KEY, pedido_id INTEGER NOT NULL, producto_id INTEGER,
  nombre TEXT NOT NULL, precio REAL NOT NULL, cantidad INTEGER NOT NULL,
  sabores TEXT DEFAULT '', nota TEXT DEFAULT '', variante TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS ventas(
  id INTEGER PRIMARY KEY, numero INTEGER NOT NULL, creado TEXT NOT NULL,
  metodo TEXT NOT NULL, subtotal REAL, descuento_pct REAL DEFAULT 0, descuento REAL DEFAULT 0,
  total REAL NOT NULL, base REAL, iva REAL, iva_pct REAL, recibido REAL, cambio REAL,
  referencia TEXT DEFAULT '', cliente_nombre TEXT DEFAULT '', identificacion TEXT DEFAULT '',
  email TEXT DEFAULT '', cliente_direccion TEXT DEFAULT '', tipo TEXT, mesa INTEGER,
  usuario_id INTEGER, anulada INTEGER DEFAULT 0, anulada_motivo TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS movimientos(
  id INTEGER PRIMARY KEY, producto_id INTEGER NOT NULL, tipo TEXT NOT NULL,
  cantidad REAL NOT NULL, nota TEXT DEFAULT '', creado TEXT NOT NULL,
  usuario_id INTEGER, venta_id INTEGER);
CREATE TABLE IF NOT EXISTS ajustes(clave TEXT PRIMARY KEY, valor TEXT);
CREATE INDEX IF NOT EXISTS ix_ped_estado ON pedidos(estado);
CREATE INDEX IF NOT EXISTS ix_ped_creado ON pedidos(creado);
CREATE INDEX IF NOT EXISTS ix_items_ped ON pedido_items(pedido_id);
CREATE INDEX IF NOT EXISTS ix_ventas_creado ON ventas(creado);
"""

MENU_VERSION = "2"
# nombre, descripción, precio, categoría, imagen, extra
# extra: {"piezas", "piezas_promo", "sabores_min", "sabores_max", "variantes": [[nombre, precio], ...]}
MENU_INICIAL = [
    ("Hamburguesa Tito", "Queso cheddar, cebolla caramelizada, mayonesa especial Tito, morrón asado y mermelada de tocino.", 4.75, "hamburguesas", "productos/tito-burger.jpg", {}),
    ("Hamburguesa doble", "Doble carne, doble queso cheddar, cebolla caramelizada, mayonesa finas hierbas y mayonesa morrón.", 6.00, "hamburguesas", "productos/big-boss.jpg", {}),
    ("Hamburguesa parrillera", "Chorizo paisa, queso cheddar, chimichurri, cebolla caramelizada y mayonesa morrón.", 4.25, "hamburguesas", "productos/parrillera.jpg", {}),
    ("Hamburguesa hawaiana", "Piña asada, queso cheddar, cebolla caramelizada y mayonesa finas hierbas.", 3.75, "hamburguesas", "productos/hawai.jpg", {}),
    ("Hamburguesa clásica", "Queso cheddar, cebolla caramelizada y mayonesa morrón.", 3.25, "hamburguesas", "productos/hamburguesa-carbon.jpg", {}),
    ("Parrillada Tito", "Chuleta, lomo, pollo, cuero, chorizo parrillero y chorizo paisa.", 11.90, "especialidades", "productos/cortes.jpg", {}),
    ("Súper picadita", "Lomo, pollo, cuero, chorizo parrillero y chorizo paisa.", 8.50, "especialidades", "productos/cortes.jpg", {}),
    ("Ribeye", "", 9.50, "especialidades", "productos/cortes.jpg", {}),
    ("T-bone", "", 10.00, "especialidades", "productos/cortes.jpg", {}),
    ("Picaña", "", 10.50, "especialidades", "productos/cortes.jpg", {}),
    ("Lomo de res", "", 6.00, "asados", "productos/cortes.jpg", {}),
    ("Filete de pollo", "", 5.50, "asados", "productos/pollo-parrilla.jpg", {}),
    ("Chuleta de cerdo", "", 6.00, "asados", "", {}),
    ("Costillas BBQ", "Ensalada y papas fritas.", 7.00, "antojitos", "productos/costillas-bbq.jpg", {}),
    ("Choripán clásico", "Mayonesa morrón, chimichurri y papas fritas.", 4.00, "antojitos", "", {}),
    ("Papa chili", "Carne molida, frijoles y queso cheddar.", 5.00, "antojitos", "", {}),
    ("6 alitas", "1 sabor. No aplica a la promoción.", 5.49, "alitas", "productos/alitas.jpg", {"piezas": 6, "sabores_min": 1, "sabores_max": 1}),
    ("8 alitas", "2 sabores. Martes y jueves: 12 alitas.", 7.49, "alitas", "productos/alitas.jpg", {"piezas": 8, "piezas_promo": 12, "sabores_min": 1, "sabores_max": 2}),
    ("16 alitas", "3 sabores. Martes y jueves: 24 alitas.", 13.99, "alitas", "productos/alitas.jpg", {"piezas": 16, "piezas_promo": 24, "sabores_min": 1, "sabores_max": 3}),
    ("22 alitas", "4 sabores. Martes y jueves: 33 alitas.", 18.49, "alitas", "productos/alitas.jpg", {"piezas": 22, "piezas_promo": 33, "sabores_min": 1, "sabores_max": 4}),
    ("Limonada", "", 1.25, "limonadas", "productos/limonadas.jpg", {"variantes": [["Vaso", 1.25], ["Jarra", 3.50]]}),
    ("Limonada rosada", "", 1.50, "limonadas", "productos/limonadas.jpg", {"variantes": [["Vaso", 1.50], ["Jarra", 4.00]]}),
    ("Limonada frutos rojos", "", 1.75, "limonadas", "productos/limonadas.jpg", {"variantes": [["Vaso", 1.75], ["Jarra", 4.50]]}),
    ("Limonada fresh", "", 2.00, "limonadas", "productos/limonadas.jpg", {"variantes": [["Vaso", 2.00], ["Jarra", 5.00]]}),
    ("Gaseosa personal", "", 0.75, "bebidas", "", {}),
    ("Gaseosa de 1 litro", "", 1.50, "bebidas", "", {}),
    ("Gaseosa de 1.5 litros", "", 2.00, "bebidas", "", {}),
    ("Fuze Tea grande", "", 2.50, "bebidas", "", {}),
    ("Fuze Tea mediano", "", 1.75, "bebidas", "", {}),
    ("Porción de papas", "", 1.50, "extras", "", {}),
    ("Porción de carne de hamburguesa", "", 1.50, "extras", "", {}),
    ("Porción de ensalada", "", 1.50, "extras", "", {}),
    ("Porción de piña", "", 0.50, "extras", "", {}),
]
STOCK_INICIAL = [("Gaseosa personal", 24), ("Gaseosa de 1 litro", 12), ("Gaseosa de 1.5 litros", 12),
                 ("Fuze Tea grande", 12), ("Fuze Tea mediano", 12), ("Costillas BBQ", 10), ("Picaña", 8), ("T-bone", 8)]


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH, timeout=10)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys=ON")
    return g.db


@app.teardown_appcontext
def _close_db(_exc):
    conn = g.pop("db", None)
    if conn is not None:
        conn.close()


def q(sql, args=(), one=False):
    cur = db().execute(sql, args)
    rows = [dict(r) for r in cur.fetchall()]
    return (rows[0] if rows else None) if one else rows


def ahora():
    return ahora_local().isoformat(timespec="seconds")


def ahora_local():
    """Hora del restaurante, sin importar en qué país esté el servidor (Render usa UTC)."""
    return datetime.now(ZONA).replace(tzinfo=None) if ZONA else datetime.now()


def hoy():
    return ahora_local().date()


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.executescript(SCHEMA)
    conn.execute("PRAGMA journal_mode=WAL")
    # Columnas agregadas en versiones nuevas (bases creadas antes)
    for tabla, col, tipo in [("productos", "variantes", "TEXT DEFAULT ''"), ("productos", "piezas_promo", "INTEGER DEFAULT 0"),
                             ("pedido_items", "variante", "TEXT DEFAULT ''")]:
        cols = [r[1] for r in conn.execute(f"PRAGMA table_info({tabla})")]
        if col not in cols:
            conn.execute(f"ALTER TABLE {tabla} ADD COLUMN {col} {tipo}")
    # Ajustes que cambiaron de valor por defecto: se actualizan solo si nadie los editó
    viejos = {"nombre": "TITO BURGER", "eslogan": "Hamburguesas y parrilla al carbón",
              "sabores": "BBQ Clásica, BBQ Picante, Miel y Mostaza, Parmesano, Maracuyá"}
    for k, v in viejos.items():
        conn.execute("UPDATE ajustes SET valor=? WHERE clave=? AND valor=?", (AJUSTES_INICIALES[k], k, v))
    for k, v in AJUSTES_INICIALES.items():
        conn.execute("INSERT OR IGNORE INTO ajustes(clave, valor) VALUES(?,?)", (k, v))
    version = (conn.execute("SELECT valor FROM ajustes WHERE clave='menu_version'").fetchone() or [""])[0]
    if version != MENU_VERSION:
        # Carga el menú oficial. Lo anterior con ventas se oculta (queda en el historial); lo demás se borra.
        conn.execute("UPDATE productos SET activo=0 WHERE id IN (SELECT DISTINCT producto_id FROM pedido_items)")
        conn.execute("DELETE FROM movimientos WHERE producto_id NOT IN (SELECT DISTINCT producto_id FROM pedido_items WHERE producto_id IS NOT NULL)")
        conn.execute("DELETE FROM productos WHERE id NOT IN (SELECT DISTINCT producto_id FROM pedido_items WHERE producto_id IS NOT NULL)")
        for i, (nombre, desc, precio, cat, img, x) in enumerate(MENU_INICIAL):
            conn.execute(
                "INSERT INTO productos(nombre,descripcion,precio,categoria,imagen,orden,piezas,piezas_promo,sabores_min,sabores_max,variantes)"
                " VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                (nombre, desc, precio, cat, img, i, x.get("piezas", 0), x.get("piezas_promo", 0), x.get("sabores_min", 0),
                 x.get("sabores_max", 0), json.dumps(x["variantes"], ensure_ascii=False) if x.get("variantes") else ""))
        for nombre, stock in STOCK_INICIAL:
            conn.execute("UPDATE productos SET control_stock=1, stock=?, stock_minimo=4 WHERE nombre=? AND activo=1", (stock, nombre))
        conn.execute("INSERT OR REPLACE INTO ajustes(clave, valor) VALUES('menu_version', ?)", (MENU_VERSION,))
    if conn.execute("SELECT COUNT(*) FROM usuarios").fetchone()[0] == 0:
        # En la nube (Render) se puede fijar la clave con la variable de entorno TITO_ADMIN_CLAVE
        fija = os.environ.get("TITO_ADMIN_CLAVE", "")
        clave = fija if len(fija) >= 8 else secrets.token_urlsafe(6)
        conn.execute(
            "INSERT INTO usuarios(usuario,nombre,rol,clave_hash,cambiar_clave,creado) VALUES(?,?,?,?,?,?)",
            ("admin", "Administrador", "admin", generate_password_hash(clave), 0 if fija else 1, ahora()))
        if not fija:
            with open(os.path.join(DATA, "CLAVE_INICIAL_ADMIN.txt"), "w", encoding="utf-8") as f:
                f.write(f"Usuario: admin\nContraseña temporal: {clave}\n"
                        "Se pedirá cambiarla en el primer ingreso. Borra este archivo después.\n")
            print("\n  Primer arranque: usuario 'admin', contraseña temporal:", clave, flush=True)
            print("  (también quedó en datos/CLAVE_INICIAL_ADMIN.txt)\n", flush=True)
        else:
            print("\n  Primer arranque: usuario 'admin' creado con la clave de TITO_ADMIN_CLAVE\n", flush=True)
    conn.commit()
    conn.close()


def ajustes():
    return {r["clave"]: r["valor"] for r in q("SELECT clave, valor FROM ajustes")}


def lista_sabores(a=None):
    a = a or ajustes()
    return [s.strip() for s in (a.get("sabores") or "").split(",") if s.strip()]


# --------------------------------------------------------------------------- #
#  Utilidades
# --------------------------------------------------------------------------- #

class ErrorAPI(Exception):
    def __init__(self, msg, code=400):
        super().__init__(msg)
        self.msg, self.code = msg, code


@app.errorhandler(ErrorAPI)
def _error_api(e):
    return jsonify(error=e.msg), e.code


@app.errorhandler(413)
def _muy_grande(_e):
    return jsonify(error="El archivo es demasiado grande (máximo 4 MB)."), 413


def cuerpo():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ErrorAPI("Se esperaba un cuerpo JSON.")
    return data


def texto(v, maximo=200):
    return str(v or "").strip()[:maximo]


def numero(v, defecto=0.0, minimo=None, maximo=None):
    try:
        n = float(v)
    except (TypeError, ValueError):
        n = defecto
    if n != n:  # NaN
        n = defecto
    if minimo is not None:
        n = max(minimo, n)
    if maximo is not None:
        n = min(maximo, n)
    return n


def r2(x):
    return round(float(x) + 1e-9, 2)


def usuario_actual():
    uid = session.get("uid")
    if not uid:
        return None
    if "usuario" not in g:
        g.usuario = q("SELECT id, usuario, nombre, rol, cambiar_clave FROM usuarios WHERE id=? AND activo=1",
                      (uid,), one=True)
    return g.usuario


def requiere(*roles):
    """Protege un endpoint de API. Sin roles: cualquier usuario con sesión. El admin siempre pasa."""
    def deco(fn):
        @wraps(fn)
        def inner(*a, **kw):
            u = usuario_actual()
            if not u:
                raise ErrorAPI("Tu sesión terminó. Vuelve a ingresar.", 401)
            if u["cambiar_clave"] and fn.__name__ not in ("api_yo", "api_cambiar_clave"):
                raise ErrorAPI("Primero debes crear tu nueva contraseña.", 403)
            if roles and u["rol"] != "admin" and u["rol"] not in roles:
                raise ErrorAPI("No tienes permiso para esta acción.", 403)
            return fn(*a, **kw)
        return inner
    return deco


@app.before_request
def _proteger_json():
    # Las escrituras a la API solo aceptan JSON (o archivos en la subida de imagen):
    # un formulario de otro sitio no puede enviar este tipo de contenido.
    if request.path.startswith("/api/") and request.method in ("POST", "PUT", "PATCH", "DELETE"):
        if request.path.endswith("/imagen"):
            return None
        if request.method != "DELETE" and not request.is_json:
            return jsonify(error="Tipo de contenido no permitido."), 415


@app.after_request
def _cabeceras(resp):
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("Referrer-Policy", "same-origin")
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


# --------------------------------------------------------------------------- #
#  Páginas
# --------------------------------------------------------------------------- #

PAGINAS = {
    "panel": ("panel.html", ("cajero",)),
    "caja": ("caja.html", ("cajero",)),
    "cocina": ("cocina.html", ("cajero", "cocina")),
    "mesero": ("mesero.html", ("cajero", "mesero")),
    "inventario": ("inventario.html", ("cajero",)),
    "reportes": ("reportes.html", ()),
    "admin": ("admin.html", ()),
}
INICIO_POR_ROL = {"admin": "/panel", "cajero": "/panel", "cocina": "/cocina", "mesero": "/mesero"}


def pagina(nombre):
    resp = send_from_directory(PAGES, nombre)
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/")
def web_publica():
    return pagina("inicio.html")


@app.route("/menu")
def menu_qr():
    return pagina("menu.html")


@app.route("/sw.js")
def service_worker():
    # Debe servirse desde la raíz para controlar todas las pantallas de la app instalada
    resp = send_from_directory(os.path.join(STATIC, "js"), "sw.js", mimetype="application/javascript")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/offline")
def offline():
    return pagina("offline.html")


@app.route("/seguimiento/<token>")
def seguimiento_page(token):
    return pagina("seguimiento.html")


@app.route("/login")
def login_page():
    u = usuario_actual()
    if u and not u["cambiar_clave"]:
        return redirect(INICIO_POR_ROL.get(u["rol"], "/"))
    return pagina("login.html")


@app.route("/<nombre>")
def pagina_personal(nombre):
    if nombre not in PAGINAS:
        abort(404)
    archivo, roles = PAGINAS[nombre]
    u = usuario_actual()
    if not u or u["cambiar_clave"]:
        return redirect(f"/login?volver=/{nombre}")
    if u["rol"] != "admin" and u["rol"] not in roles:
        return redirect(INICIO_POR_ROL.get(u["rol"], "/login"))
    return pagina(archivo)


@app.route("/ticket/<int:venta_id>")
def ticket_page(venta_id):
    if not usuario_actual():
        return redirect("/login")
    return pagina("ticket.html")


@app.errorhandler(404)
def _no_encontrado(e):
    if request.path.startswith("/api/"):
        return jsonify(error="No encontrado."), 404
    return pagina("404.html"), 404


# --------------------------------------------------------------------------- #
#  Sesión
# --------------------------------------------------------------------------- #

_intentos = {}


def _limitar(clave, maximo, ventana):
    now = time.time()
    lista = [t for t in _intentos.get(clave, []) if now - t < ventana]
    if len(lista) >= maximo:
        return False
    lista.append(now)
    _intentos[clave] = lista
    return True


@app.post("/api/login")
def api_login():
    d = cuerpo()
    usuario = texto(d.get("usuario"), 60).lower()
    if not _limitar("login:" + (request.remote_addr or ""), 8, 300):
        raise ErrorAPI("Demasiados intentos. Espera unos minutos.", 429)
    u = q("SELECT * FROM usuarios WHERE lower(usuario)=? AND activo=1", (usuario,), one=True)
    if not u or not check_password_hash(u["clave_hash"], str(d.get("clave") or "")):
        raise ErrorAPI("Usuario o contraseña incorrectos.", 401)
    session.clear()
    session.permanent = True
    session["uid"] = u["id"]
    return jsonify(usuario=u["usuario"], nombre=u["nombre"], rol=u["rol"],
                   cambiar_clave=bool(u["cambiar_clave"]), inicio=INICIO_POR_ROL.get(u["rol"], "/"))


@app.post("/api/logout")
def api_logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/yo")
@requiere()
def api_yo():
    u = usuario_actual()
    a = ajustes()
    return jsonify(**u, rol_nombre=ROLES.get(u["rol"], u["rol"]), inicio=INICIO_POR_ROL.get(u["rol"]),
                   negocio=a.get("nombre"))


@app.post("/api/yo/clave")
@requiere()
def api_cambiar_clave():
    d = cuerpo()
    u = q("SELECT * FROM usuarios WHERE id=?", (session["uid"],), one=True)
    if not check_password_hash(u["clave_hash"], str(d.get("actual") or "")):
        raise ErrorAPI("La contraseña actual no es correcta.")
    nueva = str(d.get("nueva") or "")
    if len(nueva) < 8:
        raise ErrorAPI("La nueva contraseña debe tener al menos 8 caracteres.")
    db().execute("UPDATE usuarios SET clave_hash=?, cambiar_clave=0 WHERE id=?",
                 (generate_password_hash(nueva), u["id"]))
    db().commit()
    archivo = os.path.join(DATA, "CLAVE_INICIAL_ADMIN.txt")
    if u["usuario"] == "admin" and os.path.exists(archivo):
        os.remove(archivo)
    return jsonify(ok=True, inicio=INICIO_POR_ROL.get(u["rol"], "/"))


# --------------------------------------------------------------------------- #
#  Menú
# --------------------------------------------------------------------------- #

def producto_publico(p):
    disponible = bool(p["activo"]) and (not p["control_stock"] or p["stock"] > 0)
    return {
        "id": p["id"], "nombre": p["nombre"], "descripcion": p["descripcion"], "precio": p["precio"],
        "categoria": p["categoria"], "imagen": ("/static/img/" + p["imagen"]) if p["imagen"] else "",
        "piezas": p["piezas"], "piezas_promo": p["piezas_promo"], "sabores_min": p["sabores_min"],
        "sabores_max": p["sabores_max"], "variantes": variantes_de(p), "disponible": disponible,
    }


def variantes_de(p):
    try:
        v = json.loads(p["variantes"] or "[]")
        return [{"nombre": str(x[0]), "precio": float(x[1])} for x in v if len(x) == 2]
    except (ValueError, TypeError):
        return []


def promo_alitas_hoy(a=None):
    a = a or ajustes()
    dias = {d.strip() for d in (a.get("dias_promo_alitas") or "").split(",")}
    return str(hoy().isoweekday()) in dias


@app.get("/api/menu")
def api_menu():
    a = ajustes()
    productos = q("SELECT * FROM productos WHERE activo=1 ORDER BY orden, id")
    return jsonify(
        negocio={k: a.get(k, "") for k in ("nombre", "eslogan", "direccion", "telefono", "whatsapp", "horario")},
        pedidos_activos=a.get("menu_publico_activo") == "1",
        categorias=[{"id": c, "nombre": n, "nota": nota} for c, n, nota in CATEGORIAS],
        productos=[producto_publico(p) for p in productos],
        sabores=lista_sabores(a),
        mesas=int(numero(a.get("mesas"), 8)),
        limite_cocina_min=int(numero(a.get("limite_cocina_min"), 15)),
        promo_alitas_hoy=promo_alitas_hoy(a),
        precio_sabor_extra=numero(a.get("precio_sabor_extra"), 0, 0, 100),
    )


# --------------------------------------------------------------------------- #
#  Pedidos
# --------------------------------------------------------------------------- #

def armar_items(items_in, publico):
    """Valida los ítems contra la base de datos. Los precios SIEMPRE salen del servidor."""
    if not isinstance(items_in, list) or not items_in:
        raise ErrorAPI("El pedido no tiene productos.")
    if len(items_in) > 60:
        raise ErrorAPI("Demasiados productos en un solo pedido.")
    a = ajustes()
    sabores_ok = set(lista_sabores(a))
    extra_sabor = numero(a.get("precio_sabor_extra"), 0, 0, 100)
    promo = promo_alitas_hoy(a)
    salida, total = [], 0.0
    for it in items_in:
        if not isinstance(it, dict):
            raise ErrorAPI("Producto inválido.")
        p = q("SELECT * FROM productos WHERE id=?", (int(numero(it.get("producto_id"), 0)),), one=True)
        if not p or not p["activo"]:
            raise ErrorAPI("Uno de los productos ya no está disponible.")
        if publico and p["control_stock"] and p["stock"] <= 0:
            raise ErrorAPI(f"{p['nombre']} está agotado.")
        cant = int(numero(it.get("cantidad"), 1, 1, 50))
        sabores = it.get("sabores") or []
        if not isinstance(sabores, list):
            sabores = []
        sabores = [texto(s, 40) for s in sabores][:10]
        nombre, precio, variante = p["nombre"], p["precio"], ""
        variantes = variantes_de(p)
        if variantes:  # p. ej. limonada en vaso o jarra
            elegida = next((v for v in variantes if v["nombre"] == it.get("variante")), None)
            if not elegida:
                raise ErrorAPI(f"{p['nombre']}: elige {' o '.join(v['nombre'].lower() for v in variantes)}.")
            variante, precio = elegida["nombre"], elegida["precio"]
            nombre = f"{p['nombre']} · {variante}"
        if p["sabores_max"]:
            if len(set(sabores)) != len(sabores):
                raise ErrorAPI("No repitas sabores.")
            maximo = p["sabores_max"] + (len(sabores_ok) if extra_sabor else 0)
            if not (p["sabores_min"] <= len(sabores) <= maximo):
                raise ErrorAPI(f"{p['nombre']}: elige al menos {p['sabores_min']} sabor.")
            if sabores_ok and any(s not in sabores_ok for s in sabores):
                raise ErrorAPI("Sabor no válido.")
            extras = max(0, len(sabores) - p["sabores_max"])
            precio += extras * extra_sabor  # sabor adicional de alitas
            if promo and p["piezas_promo"]:
                nombre = f"{p['nombre']} → {p['piezas_promo']} (promo)"
        else:
            sabores = []
        precio = r2(precio)
        salida.append({"producto_id": p["id"], "nombre": nombre, "precio": precio, "variante": variante,
                       "cantidad": cant, "sabores": ", ".join(sabores), "nota": texto(it.get("nota"), 140)})
        total += precio * cant
    return salida, r2(total)


def siguiente_numero_pedido():
    dia = hoy().isoformat()
    n = q("SELECT COALESCE(MAX(numero),0) AS n FROM pedidos WHERE substr(creado,1,10)=?", (dia,), one=True)["n"]
    return n + 1


def crear_pedido(d, fuente, publico, usuario_id=None):
    tipo = d.get("tipo")
    if tipo not in TIPOS:
        raise ErrorAPI("Tipo de pedido no válido.")
    mesa = None
    a = ajustes()
    if tipo == "mesa":
        mesa = int(numero(d.get("mesa"), 0))
        if not (1 <= mesa <= int(numero(a.get("mesas"), 8))):
            raise ErrorAPI("Indica un número de mesa válido.")
    cliente = d.get("cliente") if isinstance(d.get("cliente"), dict) else {}
    nombre = texto(cliente.get("nombre"), 80)
    telefono = texto(cliente.get("telefono"), 30)
    direccion = texto(cliente.get("direccion"), 200)
    if publico and tipo != "mesa" and (not nombre or not telefono):
        raise ErrorAPI("Escribe tu nombre y teléfono para el pedido.")
    if publico and tipo == "delivery" and not direccion:
        raise ErrorAPI("Escribe la dirección de entrega.")
    items, total = armar_items(d.get("items"), publico)
    con = db()
    cur = con.execute(
        "INSERT INTO pedidos(numero,token,creado,tipo,mesa,fuente,cliente_nombre,telefono,direccion,ubicacion,notas,total,usuario_id)"
        " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (siguiente_numero_pedido(), secrets.token_urlsafe(12), ahora(), tipo, mesa, fuente, nombre, telefono,
         direccion, texto(cliente.get("ubicacion"), 80), texto(d.get("notas"), 300), total, usuario_id))
    pid = cur.lastrowid
    for it in items:
        con.execute("INSERT INTO pedido_items(pedido_id,producto_id,nombre,precio,cantidad,sabores,nota,variante) VALUES(?,?,?,?,?,?,?,?)",
                    (pid, it["producto_id"], it["nombre"], it["precio"], it["cantidad"], it["sabores"], it["nota"], it["variante"]))
    con.commit()
    return pid


def pedidos_completos(where="1=1", args=(), orden="p.creado DESC", limite=500):
    pedidos = q(f"SELECT p.*, u.nombre AS atendio FROM pedidos p LEFT JOIN usuarios u ON u.id=p.usuario_id"
                f" WHERE {where} ORDER BY {orden} LIMIT {int(limite)}", args)
    if pedidos:
        ids = [p["id"] for p in pedidos]
        marks = ",".join("?" * len(ids))
        items = q(f"SELECT * FROM pedido_items WHERE pedido_id IN ({marks}) ORDER BY id", ids)
        por = {}
        for it in items:
            por.setdefault(it["pedido_id"], []).append(it)
        for p in pedidos:
            p["items"] = por.get(p["id"], [])
            p["pagado"] = p["venta_id"] is not None
    return pedidos


@app.post("/api/publico/pedidos")
def api_pedido_publico():
    if ajustes().get("menu_publico_activo") != "1":
        raise ErrorAPI("En este momento no recibimos pedidos en línea.", 403)
    if not _limitar("pub:" + (request.remote_addr or ""), 6, 600):
        raise ErrorAPI("Has enviado varios pedidos seguidos. Espera unos minutos o llámanos.", 429)
    d = cuerpo()
    fuente = "qr" if d.get("tipo") == "mesa" else "web"
    pid = crear_pedido(d, fuente, publico=True)
    p = q("SELECT numero, token FROM pedidos WHERE id=?", (pid,), one=True)
    return jsonify(numero=p["numero"], token=p["token"]), 201


@app.get("/api/publico/pedidos/<token>")
def api_seguimiento(token):
    p = q("SELECT id, numero, estado, tipo, mesa, total, creado, preparando_en, listo_en, entregado_en,"
          " cancelado_motivo, cliente_nombre, direccion, ubicacion, notas, venta_id FROM pedidos WHERE token=?",
          (token,), one=True)
    if not p:
        raise ErrorAPI("Pedido no encontrado.", 404)
    p["items"] = q("SELECT nombre, cantidad, sabores, nota, precio FROM pedido_items WHERE pedido_id=?", (p.pop("id"),))
    p["pagado"] = p.pop("venta_id") is not None
    a = ajustes()
    p["negocio"] = {k: a.get(k, "") for k in ("nombre", "telefono", "whatsapp", "direccion", "horario")}
    p["ahora"] = ahora()  # para que el contador no dependa del reloj del celular
    return jsonify(p)


@app.get("/api/pedidos")
@requiere("cajero", "cocina", "mesero")
def api_pedidos():
    vista = request.args.get("vista", "activos")
    if vista == "activos":
        return jsonify(pedidos_completos("p.estado IN ('nuevo','preparando','listo')", orden="p.creado ASC"))
    if vista == "por_cobrar":
        return jsonify(pedidos_completos("p.venta_id IS NULL AND p.estado != 'cancelado'", orden="p.creado ASC"))
    if vista == "entregados_hoy":
        return jsonify(pedidos_completos("p.estado='entregado' AND substr(p.creado,1,10)=?",
                                         (hoy().isoformat(),), limite=60))
    raise ErrorAPI("Vista no válida.")


@app.post("/api/pedidos")
@requiere("cajero", "mesero")
def api_crear_pedido():
    d = cuerpo()
    u = usuario_actual()
    fuente = "mesero" if u["rol"] == "mesero" else "caja"
    pid = crear_pedido(d, fuente, publico=False, usuario_id=u["id"])
    return jsonify(pedidos_completos("p.id=?", (pid,))[0]), 201


@app.put("/api/pedidos/<int:pid>/items")
@requiere("cajero", "mesero")
def api_editar_items(pid):
    p = q("SELECT * FROM pedidos WHERE id=?", (pid,), one=True)
    if not p:
        raise ErrorAPI("Pedido no encontrado.", 404)
    if p["estado"] != "nuevo" or p["venta_id"]:
        raise ErrorAPI("Este pedido ya está en cocina; agrega lo nuevo como otro pedido.")
    items, total = armar_items(cuerpo().get("items"), False)
    con = db()
    con.execute("DELETE FROM pedido_items WHERE pedido_id=?", (pid,))
    for it in items:
        con.execute("INSERT INTO pedido_items(pedido_id,producto_id,nombre,precio,cantidad,sabores,nota,variante) VALUES(?,?,?,?,?,?,?,?)",
                    (pid, it["producto_id"], it["nombre"], it["precio"], it["cantidad"], it["sabores"], it["nota"], it["variante"]))
    con.execute("UPDATE pedidos SET total=? WHERE id=?", (total, pid))
    con.commit()
    return jsonify(pedidos_completos("p.id=?", (pid,))[0])


TRANSICIONES = {"nuevo": {"preparando", "listo"}, "preparando": {"listo", "nuevo"}, "listo": {"entregado", "preparando"}}


@app.patch("/api/pedidos/<int:pid>")
@requiere("cajero", "cocina", "mesero")
def api_estado_pedido(pid):
    d = cuerpo()
    nuevo = d.get("estado")
    p = q("SELECT * FROM pedidos WHERE id=?", (pid,), one=True)
    if not p:
        raise ErrorAPI("Pedido no encontrado.", 404)
    if nuevo not in TRANSICIONES.get(p["estado"], set()):
        raise ErrorAPI("Ese cambio de estado no es posible.")
    rol = usuario_actual()["rol"]
    if rol == "mesero" and nuevo != "entregado":
        raise ErrorAPI("Solo cocina cambia el avance del pedido.", 403)
    campo = {"preparando": "preparando_en", "listo": "listo_en", "entregado": "entregado_en"}.get(nuevo)
    sets = "estado=?" + (f", {campo}=COALESCE({campo}, ?)" if campo else "")
    args = (nuevo, ahora(), pid) if campo else (nuevo, pid)
    db().execute(f"UPDATE pedidos SET {sets} WHERE id=?", args)
    db().commit()
    return jsonify(pedidos_completos("p.id=?", (pid,))[0])


@app.post("/api/pedidos/<int:pid>/cancelar")
@requiere("cajero", "cocina")
def api_cancelar(pid):
    p = q("SELECT * FROM pedidos WHERE id=?", (pid,), one=True)
    if not p:
        raise ErrorAPI("Pedido no encontrado.", 404)
    if p["venta_id"]:
        raise ErrorAPI("El pedido ya está cobrado; anula la venta desde Reportes.")
    if p["estado"] in ("entregado", "cancelado"):
        raise ErrorAPI("Este pedido ya no se puede cancelar.")
    motivo = texto(cuerpo().get("motivo"), 140) or "Sin motivo"
    db().execute("UPDATE pedidos SET estado='cancelado', cancelado_motivo=? WHERE id=?", (motivo, pid))
    db().commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Mesas
# --------------------------------------------------------------------------- #

@app.get("/api/mesas")
@requiere("cajero", "mesero")
def api_mesas():
    total = int(numero(ajustes().get("mesas"), 8))
    abiertos = pedidos_completos("p.tipo='mesa' AND p.venta_id IS NULL AND p.estado!='cancelado'", orden="p.creado ASC")
    mesas = []
    for n in range(1, total + 1):
        ps = [p for p in abiertos if p["mesa"] == n]
        mesas.append({
            "numero": n, "ocupada": bool(ps), "pedidos": ps,
            "total": r2(sum(p["total"] for p in ps)),
            "desde": ps[0]["creado"] if ps else None,
            "listos": sum(1 for p in ps if p["estado"] == "listo"),
            "pendientes": sum(1 for p in ps if p["estado"] in ("nuevo", "preparando")),
        })
    return jsonify(mesas)


# --------------------------------------------------------------------------- #
#  Ventas (cobros)
# --------------------------------------------------------------------------- #

@app.post("/api/ventas")
@requiere("cajero")
def api_cobrar():
    d = cuerpo()
    u = usuario_actual()
    ids = d.get("pedido_ids") or []
    if not isinstance(ids, list):
        raise ErrorAPI("Pedidos inválidos.")
    ids = [int(numero(i, 0)) for i in ids][:50]
    # Venta directa desde caja: crea el pedido y lo cobra en el mismo paso
    if d.get("pedido"):
        ids.append(crear_pedido(d["pedido"], "caja", publico=False, usuario_id=u["id"]))
    if not ids:
        raise ErrorAPI("No hay nada que cobrar.")
    marks = ",".join("?" * len(ids))
    pedidos = q(f"SELECT * FROM pedidos WHERE id IN ({marks})", ids)
    if len(pedidos) != len(set(ids)):
        raise ErrorAPI("Alguno de los pedidos no existe.")
    if any(p["venta_id"] for p in pedidos):
        raise ErrorAPI("Alguno de los pedidos ya fue cobrado.")
    if any(p["estado"] == "cancelado" for p in pedidos):
        raise ErrorAPI("Hay un pedido cancelado en la cuenta.")
    metodo = d.get("metodo")
    if metodo not in METODOS:
        raise ErrorAPI("Elige el método de pago.")
    a = ajustes()
    subtotal = r2(sum(p["total"] for p in pedidos))
    desc_pct = numero(d.get("descuento_pct"), 0, 0, 100)
    descuento = r2(subtotal * desc_pct / 100)
    total = r2(subtotal - descuento)
    iva_pct = numero(a.get("iva"), 0, 0, 50)
    base = r2(total / (1 + iva_pct / 100))
    iva = r2(total - base)
    recibido = r2(numero(d.get("recibido"), total)) if metodo == "efectivo" else total
    if metodo == "efectivo" and recibido + 0.001 < total:
        raise ErrorAPI(f"Falta dinero: el total es ${total:.2f}.")
    cliente = d.get("cliente") if isinstance(d.get("cliente"), dict) else {}
    ident = texto(cliente.get("identificacion"), 13)
    if ident and (not ident.isdigit() or len(ident) not in (10, 13)):
        raise ErrorAPI("La cédula debe tener 10 dígitos o el RUC 13.")
    primero = pedidos[0]
    con = db()
    num = q("SELECT COALESCE(MAX(numero),0)+1 AS n FROM ventas", one=True)["n"]
    cur = con.execute(
        "INSERT INTO ventas(numero,creado,metodo,subtotal,descuento_pct,descuento,total,base,iva,iva_pct,recibido,cambio,"
        "referencia,cliente_nombre,identificacion,email,cliente_direccion,tipo,mesa,usuario_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        (num, ahora(), metodo, subtotal, desc_pct, descuento, total, base, iva, iva_pct, recibido, r2(recibido - total),
         texto(d.get("referencia"), 60), texto(cliente.get("nombre"), 80) or primero["cliente_nombre"] or "Consumidor final",
         ident or "9999999999999", texto(cliente.get("email"), 120), texto(cliente.get("direccion"), 200),
         primero["tipo"], primero["mesa"], u["id"]))
    vid = cur.lastrowid
    con.execute(f"UPDATE pedidos SET venta_id=? WHERE id IN ({marks})", (vid, *ids))
    # Descontar inventario de los productos con control de stock
    items = q(f"SELECT pi.producto_id, SUM(pi.cantidad) c FROM pedido_items pi JOIN productos pr ON pr.id=pi.producto_id"
              f" WHERE pi.pedido_id IN ({marks}) AND pr.control_stock=1 GROUP BY pi.producto_id", ids)
    for it in items:
        con.execute("UPDATE productos SET stock=stock-? WHERE id=?", (it["c"], it["producto_id"]))
        con.execute("INSERT INTO movimientos(producto_id,tipo,cantidad,nota,creado,usuario_id,venta_id) VALUES(?,?,?,?,?,?,?)",
                    (it["producto_id"], "venta", -it["c"], f"Venta N.º {num}", ahora(), u["id"], vid))
    con.commit()
    return jsonify(venta_detalle(vid)), 201


def venta_detalle(vid):
    v = q("SELECT v.*, u.nombre AS cajero FROM ventas v LEFT JOIN usuarios u ON u.id=v.usuario_id WHERE v.id=?",
          (vid,), one=True)
    if not v:
        raise ErrorAPI("Venta no encontrada.", 404)
    v["pedidos"] = pedidos_completos("p.venta_id=?", (vid,), orden="p.creado ASC")
    v["metodo_nombre"] = METODOS.get(v["metodo"], v["metodo"])
    v["tipo_nombre"] = TIPOS.get(v["tipo"], v["tipo"])
    a = ajustes()
    v["negocio"] = {k: a.get(k, "") for k in ("nombre", "eslogan", "direccion", "telefono", "ruc", "pie_ticket")}
    return v


@app.get("/api/ventas/<int:vid>")
@requiere("cajero")
def api_venta(vid):
    return jsonify(venta_detalle(vid))


@app.post("/api/ventas/<int:vid>/anular")
@requiere("admin")
def api_anular(vid):
    v = q("SELECT * FROM ventas WHERE id=?", (vid,), one=True)
    if not v or v["anulada"]:
        raise ErrorAPI("La venta no existe o ya está anulada.")
    motivo = texto(cuerpo().get("motivo"), 140)
    if not motivo:
        raise ErrorAPI("Escribe el motivo de la anulación.")
    con = db()
    con.execute("UPDATE ventas SET anulada=1, anulada_motivo=? WHERE id=?", (motivo, vid))
    for m in q("SELECT * FROM movimientos WHERE venta_id=? AND tipo='venta'", (vid,)):
        con.execute("UPDATE productos SET stock=stock-? WHERE id=?", (m["cantidad"], m["producto_id"]))
        con.execute("INSERT INTO movimientos(producto_id,tipo,cantidad,nota,creado,usuario_id,venta_id) VALUES(?,?,?,?,?,?,?)",
                    (m["producto_id"], "devolucion", -m["cantidad"], f"Anulación venta N.º {v['numero']}", ahora(),
                     session["uid"], vid))
    con.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Reportes
# --------------------------------------------------------------------------- #

def rango():
    dia = hoy()
    try:
        desde = date.fromisoformat(request.args.get("desde") or dia.isoformat())
        hasta = date.fromisoformat(request.args.get("hasta") or dia.isoformat())
    except ValueError:
        raise ErrorAPI("Fecha no válida.")
    if hasta < desde:
        desde, hasta = hasta, desde
    return desde, hasta


def puede_ver_reporte(desde, hasta):
    u = usuario_actual()
    if u["rol"] == "admin":
        return
    dia = hoy()
    if u["rol"] == "cajero" and desde == dia and hasta == dia:
        return  # el cajero solo ve el cierre del día
    raise ErrorAPI("No tienes permiso para ver este reporte.", 403)


def datos_reporte(desde, hasta):
    a, b = desde.isoformat(), (hasta + timedelta(days=1)).isoformat()
    ventas = q("SELECT v.*, u.nombre AS cajero FROM ventas v LEFT JOIN usuarios u ON u.id=v.usuario_id"
               " WHERE v.creado>=? AND v.creado<? ORDER BY v.creado DESC", (a, b))
    validas = [v for v in ventas if not v["anulada"]]
    ids = [v["id"] for v in validas]
    productos, por_categoria = [], []
    if ids:
        marks = ",".join("?" * len(ids))
        productos = q(f"SELECT pi.nombre, SUM(pi.cantidad) cantidad, SUM(pi.cantidad*pi.precio) total"
                      f" FROM pedido_items pi JOIN pedidos p ON p.id=pi.pedido_id WHERE p.venta_id IN ({marks})"
                      f" GROUP BY pi.nombre ORDER BY cantidad DESC", ids)
        por_categoria = q(f"SELECT COALESCE(pr.categoria,'otros') categoria, SUM(pi.cantidad*pi.precio) total"
                          f" FROM pedido_items pi JOIN pedidos p ON p.id=pi.pedido_id LEFT JOIN productos pr ON pr.id=pi.producto_id"
                          f" WHERE p.venta_id IN ({marks}) GROUP BY 1 ORDER BY total DESC", ids)
    total = r2(sum(v["total"] for v in validas))

    def agrupar(clave):
        res = {}
        for v in validas:
            k = clave(v)
            res.setdefault(k, {"total": 0.0, "ventas": 0})
            res[k]["total"] = r2(res[k]["total"] + v["total"])
            res[k]["ventas"] += 1
        return res

    tiempos = q("SELECT (julianday(listo_en)-julianday(creado))*1440 AS m FROM pedidos"
                " WHERE listo_en IS NOT NULL AND creado>=? AND creado<?", (a, b))
    prom_cocina = r2(sum(t["m"] for t in tiempos) / len(tiempos)) if tiempos else None
    cancelados = q("SELECT COUNT(*) n FROM pedidos WHERE estado='cancelado' AND creado>=? AND creado<?", (a, b), one=True)["n"]
    return {
        "desde": desde.isoformat(), "hasta": hasta.isoformat(),
        "resumen": {
            "total": total, "ventas": len(validas),
            "ticket_promedio": r2(total / len(validas)) if validas else 0,
            "iva": r2(sum(v["iva"] or 0 for v in validas)),
            "descuentos": r2(sum(v["descuento"] or 0 for v in validas)),
            "efectivo": r2(sum(v["total"] for v in validas if v["metodo"] == "efectivo")),
            "anuladas": len(ventas) - len(validas), "cancelados": cancelados,
            "tiempo_cocina_min": prom_cocina,
        },
        "por_metodo": agrupar(lambda v: METODOS.get(v["metodo"], v["metodo"])),
        "por_tipo": agrupar(lambda v: TIPOS.get(v["tipo"], v["tipo"] or "—")),
        "por_hora": agrupar(lambda v: v["creado"][11:13]),
        "por_dia": agrupar(lambda v: v["creado"][:10]),
        "por_cajero": agrupar(lambda v: v["cajero"] or "—"),
        "productos": productos,
        "por_categoria": [{"categoria": CAT_NOMBRE.get(c["categoria"], c["categoria"]), "total": r2(c["total"])}
                          for c in por_categoria],
        "ventas": ventas,
    }


@app.get("/api/reportes")
@requiere("cajero")
def api_reportes():
    desde, hasta = rango()
    puede_ver_reporte(desde, hasta)
    return jsonify(datos_reporte(desde, hasta))


@app.get("/api/reportes/excel")
@requiere("admin")
def api_reporte_excel():
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Alignment, Font, PatternFill
    except ImportError:
        raise ErrorAPI("Falta instalar openpyxl:  pip install openpyxl", 500)
    desde, hasta = rango()
    r = datos_reporte(desde, hasta)
    nombre = ajustes().get("nombre", "TITO BURGER")
    wb = Workbook()
    head_fill, head_font = PatternFill("solid", fgColor="1E1915"), Font(bold=True, color="FFFFFF")
    money = '"$"#,##0.00'

    def encabezado(ws, fila, columnas):
        for i, c in enumerate(columnas, 1):
            cell = ws.cell(row=fila, column=i, value=c)
            cell.fill, cell.font = head_fill, head_font
            cell.alignment = Alignment(horizontal="center")

    ws = wb.active
    ws.title = "Resumen"
    ws["A1"] = f"{nombre} · Reporte de ventas"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = f"Del {r['desde']} al {r['hasta']}"
    s = r["resumen"]
    filas = [("Ventas totales", s["total"]), ("Número de ventas", s["ventas"]), ("Ticket promedio", s["ticket_promedio"]),
             ("IVA incluido", s["iva"]), ("Descuentos", s["descuentos"]), ("Efectivo", s["efectivo"]),
             ("Ventas anuladas", s["anuladas"]), ("Pedidos cancelados", s["cancelados"])]
    for i, (k, v) in enumerate(filas, 4):
        ws.cell(row=i, column=1, value=k)
        c = ws.cell(row=i, column=2, value=v)
        if isinstance(v, float):
            c.number_format = money
    fila = len(filas) + 6
    encabezado(ws, fila, ["Método de pago", "Ventas", "Total"])
    for k, v in r["por_metodo"].items():
        fila += 1
        ws.append([k, v["ventas"], v["total"]])
        ws.cell(row=fila, column=3).number_format = money
    ws.column_dimensions["A"].width = 26
    ws.column_dimensions["B"].width = 16
    ws.column_dimensions["C"].width = 14

    ws2 = wb.create_sheet("Ventas")
    encabezado(ws2, 1, ["N.º", "Fecha", "Hora", "Tipo", "Mesa", "Cliente", "Cédula/RUC", "Método", "Subtotal",
                        "Descuento", "Total", "IVA", "Cajero", "Estado"])
    for v in reversed(r["ventas"]):
        ws2.append([v["numero"], v["creado"][:10], v["creado"][11:16], TIPOS.get(v["tipo"], v["tipo"]), v["mesa"],
                    v["cliente_nombre"], v["identificacion"], METODOS.get(v["metodo"], v["metodo"]), v["subtotal"],
                    v["descuento"], v["total"], v["iva"], v["cajero"], "Anulada" if v["anulada"] else "Válida"])
    for row in ws2.iter_rows(min_row=2, min_col=9, max_col=12):
        for c in row:
            c.number_format = money
    for col, w in zip("ABCDEFGHIJKLMN", (7, 12, 7, 12, 6, 24, 15, 14, 11, 11, 11, 10, 16, 10)):
        ws2.column_dimensions[col].width = w
    ws2.freeze_panes = "A2"

    ws3 = wb.create_sheet("Productos")
    encabezado(ws3, 1, ["Producto", "Cantidad", "Total"])
    for p in r["productos"]:
        ws3.append([p["nombre"], p["cantidad"], r2(p["total"])])
    for row in ws3.iter_rows(min_row=2, min_col=3, max_col=3):
        for c in row:
            c.number_format = money
    ws3.column_dimensions["A"].width = 30

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return send_file(buf, as_attachment=True, download_name=f"Ventas_{r['desde']}_a_{r['hasta']}.xlsx",
                     mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")


# --------------------------------------------------------------------------- #
#  Inventario
# --------------------------------------------------------------------------- #

TIPOS_MOV = {"entrada": 1, "produccion": 1, "merma": -1, "ajuste": 0}


@app.get("/api/inventario")
@requiere("cajero")
def api_inventario():
    productos = q("SELECT id, nombre, categoria, stock, stock_minimo, control_stock, activo FROM productos"
                  " WHERE control_stock=1 ORDER BY nombre")
    movs = q("SELECT m.*, p.nombre producto, u.nombre usuario FROM movimientos m JOIN productos p ON p.id=m.producto_id"
             " LEFT JOIN usuarios u ON u.id=m.usuario_id ORDER BY m.id DESC LIMIT 200")
    desde = (hoy() - timedelta(days=6)).isoformat()
    semana = q("SELECT substr(creado,1,10) dia, tipo, SUM(cantidad) c FROM movimientos WHERE creado>=? GROUP BY 1,2", (desde,))
    return jsonify(productos=productos, movimientos=movs, semana=semana)


@app.post("/api/inventario/movimientos")
@requiere("cajero")
def api_movimiento():
    d = cuerpo()
    tipo = d.get("tipo")
    if tipo not in TIPOS_MOV:
        raise ErrorAPI("Tipo de movimiento no válido.")
    p = q("SELECT * FROM productos WHERE id=? AND control_stock=1", (int(numero(d.get("producto_id"), 0)),), one=True)
    if not p:
        raise ErrorAPI("Elige un producto con control de inventario.")
    cant = numero(d.get("cantidad"), 0, 0, 100000)
    if tipo == "ajuste":
        delta = cant - p["stock"]  # el ajuste fija el stock contado
    else:
        if cant <= 0:
            raise ErrorAPI("La cantidad debe ser mayor que cero.")
        delta = cant * TIPOS_MOV[tipo]
    con = db()
    con.execute("UPDATE productos SET stock=stock+? WHERE id=?", (delta, p["id"]))
    con.execute("INSERT INTO movimientos(producto_id,tipo,cantidad,nota,creado,usuario_id) VALUES(?,?,?,?,?,?)",
                (p["id"], tipo, delta, texto(d.get("nota"), 140), ahora(), session["uid"]))
    con.commit()
    return jsonify(ok=True), 201


@app.delete("/api/inventario/movimientos/<int:mid>")
@requiere("admin")
def api_borrar_movimiento(mid):
    m = q("SELECT * FROM movimientos WHERE id=?", (mid,), one=True)
    if not m:
        raise ErrorAPI("Movimiento no encontrado.", 404)
    if m["venta_id"]:
        raise ErrorAPI("Los movimientos de ventas se revierten anulando la venta.")
    con = db()
    con.execute("UPDATE productos SET stock=stock-? WHERE id=?", (m["cantidad"], m["producto_id"]))
    con.execute("DELETE FROM movimientos WHERE id=?", (mid,))
    con.commit()
    return jsonify(ok=True)


# --------------------------------------------------------------------------- #
#  Administración
# --------------------------------------------------------------------------- #

CAMPOS_PRODUCTO = {"nombre": 80, "descripcion": 300, "categoria": 20}


def validar_producto(d, parcial=False):
    out = {}
    for k, n in CAMPOS_PRODUCTO.items():
        if k in d:
            out[k] = texto(d[k], n)
    if "categoria" in out and out["categoria"] not in CAT_KEYS:
        raise ErrorAPI("Categoría no válida.")
    if "nombre" in out and not out["nombre"]:
        raise ErrorAPI("El producto necesita un nombre.")
    if "precio" in d:
        out["precio"] = r2(numero(d["precio"], 0, 0, 10000))
    for k in ("activo", "control_stock"):
        if k in d:
            out[k] = 1 if d[k] else 0
    if "variantes" in d:
        vs = d["variantes"] if isinstance(d["variantes"], list) else []
        limpias = []
        for v in vs[:6]:
            if isinstance(v, dict) and texto(v.get("nombre"), 30):
                limpias.append([texto(v["nombre"], 30), r2(numero(v.get("precio"), 0, 0, 10000))])
        out["variantes"] = json.dumps(limpias, ensure_ascii=False) if limpias else ""
        if limpias:
            out["precio"] = min(v[1] for v in limpias)  # el precio base es el de la opción más barata
    for k in ("piezas", "piezas_promo", "sabores_min", "sabores_max", "orden"):
        if k in d:
            out[k] = int(numero(d[k], 0, 0, 999))
    if "stock_minimo" in d:
        out["stock_minimo"] = numero(d["stock_minimo"], 0, 0, 100000)
    if out.get("sabores_max", 0) and out.get("sabores_min", 1) > out["sabores_max"]:
        raise ErrorAPI("El mínimo de sabores no puede ser mayor que el máximo.")
    if not parcial and not {"nombre", "precio", "categoria"} <= out.keys():
        raise ErrorAPI("Faltan nombre, precio o categoría.")
    return out


@app.get("/api/productos")
@requiere("admin")
def api_productos():
    return jsonify(q("SELECT * FROM productos ORDER BY categoria, orden, id"))


@app.post("/api/productos")
@requiere("admin")
def api_nuevo_producto():
    p = validar_producto(cuerpo())
    p.setdefault("orden", q("SELECT COALESCE(MAX(orden),0)+1 o FROM productos", one=True)["o"])
    cols = ",".join(p)
    cur = db().execute(f"INSERT INTO productos({cols}) VALUES({','.join('?' * len(p))})", tuple(p.values()))
    db().commit()
    return jsonify(q("SELECT * FROM productos WHERE id=?", (cur.lastrowid,), one=True)), 201


@app.patch("/api/productos/<int:pid>")
@requiere("admin")
def api_editar_producto(pid):
    p = validar_producto(cuerpo(), parcial=True)
    if p:
        sets = ",".join(f"{k}=?" for k in p)
        db().execute(f"UPDATE productos SET {sets} WHERE id=?", (*p.values(), pid))
        db().commit()
    return jsonify(q("SELECT * FROM productos WHERE id=?", (pid,), one=True))


@app.delete("/api/productos/<int:pid>")
@requiere("admin")
def api_borrar_producto(pid):
    usado = q("SELECT 1 FROM pedido_items WHERE producto_id=? LIMIT 1", (pid,), one=True)
    if usado:  # se conserva para el historial
        db().execute("UPDATE productos SET activo=0 WHERE id=?", (pid,))
    else:
        db().execute("DELETE FROM movimientos WHERE producto_id=?", (pid,))
        db().execute("DELETE FROM productos WHERE id=?", (pid,))
    db().commit()
    return jsonify(ok=True, archivado=bool(usado))


@app.post("/api/productos/<int:pid>/imagen")
@requiere("admin")
def api_imagen_producto(pid):
    f = request.files.get("imagen")
    if not f or not f.filename:
        raise ErrorAPI("Elige una imagen.")
    ext = os.path.splitext(secure_filename(f.filename))[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        raise ErrorAPI("Usa una imagen JPG, PNG o WebP.")
    nombre = f"p{pid}-{secrets.token_hex(3)}{ext}"
    f.save(os.path.join(UPLOADS, nombre))
    db().execute("UPDATE productos SET imagen=? WHERE id=?", ("productos/" + nombre, pid))
    db().commit()
    return jsonify(imagen="/static/img/productos/" + nombre)


@app.get("/api/usuarios")
@requiere("admin")
def api_usuarios():
    return jsonify(q("SELECT id, usuario, nombre, rol, activo, creado FROM usuarios ORDER BY activo DESC, nombre"))


@app.post("/api/usuarios")
@requiere("admin")
def api_nuevo_usuario():
    d = cuerpo()
    usuario = texto(d.get("usuario"), 40).lower()
    if not usuario.replace(".", "").replace("_", "").isalnum():
        raise ErrorAPI("El usuario solo puede tener letras, números, punto o guion bajo.")
    if d.get("rol") not in ROLES:
        raise ErrorAPI("Rol no válido.")
    clave = str(d.get("clave") or "")
    if len(clave) < 8:
        raise ErrorAPI("La contraseña debe tener al menos 8 caracteres.")
    try:
        db().execute("INSERT INTO usuarios(usuario,nombre,rol,clave_hash,cambiar_clave,creado) VALUES(?,?,?,?,1,?)",
                     (usuario, texto(d.get("nombre"), 60) or usuario, d["rol"], generate_password_hash(clave), ahora()))
        db().commit()
    except sqlite3.IntegrityError:
        raise ErrorAPI("Ese usuario ya existe.")
    return jsonify(ok=True), 201


@app.patch("/api/usuarios/<int:uid>")
@requiere("admin")
def api_editar_usuario(uid):
    d = cuerpo()
    sets, args = [], []
    if "nombre" in d:
        sets.append("nombre=?"); args.append(texto(d["nombre"], 60))
    if "rol" in d:
        if d["rol"] not in ROLES:
            raise ErrorAPI("Rol no válido.")
        sets.append("rol=?"); args.append(d["rol"])
    if "activo" in d:
        sets.append("activo=?"); args.append(1 if d["activo"] else 0)
    if "clave" in d:
        if len(str(d["clave"])) < 8:
            raise ErrorAPI("La contraseña debe tener al menos 8 caracteres.")
        sets += ["clave_hash=?", "cambiar_clave=1"]; args.append(generate_password_hash(str(d["clave"])))
    if uid == session["uid"] and (d.get("activo") is False or d.get("rol", "admin") != "admin"):
        raise ErrorAPI("No puedes quitarte tu propio acceso de administrador.")
    if sets:
        db().execute(f"UPDATE usuarios SET {','.join(sets)} WHERE id=?", (*args, uid))
        db().commit()
    return jsonify(ok=True)


@app.get("/api/ajustes")
@requiere("admin")
def api_ajustes():
    return jsonify(ajustes())


@app.put("/api/ajustes")
@requiere("admin")
def api_guardar_ajustes():
    d = cuerpo()
    for k in AJUSTES_INICIALES:
        if k in d:
            v = texto(d[k], 400)
            if k in ("iva", "mesas", "limite_cocina_min"):
                v = str(int(numero(v, 0, 0, 200)))
            db().execute("INSERT OR REPLACE INTO ajustes(clave,valor) VALUES(?,?)", (k, v))
    db().commit()
    return jsonify(ajustes())


def ip_local():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except OSError:
        return "127.0.0.1"


@app.get("/api/qr")
@requiere("admin")
def api_qr():
    base = request.args.get("base") or f"http://{ip_local()}:{PORT}"
    mesas = int(numero(ajustes().get("mesas"), 8))
    try:
        import segno
    except ImportError:
        segno = None
    out = []
    for n in range(1, mesas + 1):
        url = f"{base}/menu?mesa={n}"
        svg = segno.make(url, error="m").svg_inline(scale=5, dark="#1e1915") if segno else ""
        out.append({"mesa": n, "url": url, "svg": svg})
    return jsonify(base=base, qr_disponible=bool(segno), mesas=out)


@app.get("/api/respaldo")
@requiere("admin")
def api_respaldo():
    destino = os.path.join(DATA, "respaldo_temp.db")
    src = sqlite3.connect(DB_PATH)
    dst = sqlite3.connect(destino)
    src.backup(dst)
    src.close()
    dst.close()
    with open(destino, "rb") as f:
        buf = io.BytesIO(f.read())
    os.remove(destino)
    return send_file(buf, as_attachment=True, download_name=f"respaldo_tito_{hoy().isoformat()}.db",
                     mimetype="application/octet-stream")


def respaldo_diario():
    """Copia de seguridad automática, una por día, guardando las últimas 14."""
    carpeta = os.path.join(DATA, "respaldos")
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, f"tito_{hoy().isoformat()}.db")
    if os.path.exists(DB_PATH) and not os.path.exists(destino):
        shutil.copy2(DB_PATH, destino)
    for viejo in sorted(os.listdir(carpeta))[:-14]:
        os.remove(os.path.join(carpeta, viejo))


# --------------------------------------------------------------------------- #

init_db()
respaldo_diario()

if __name__ == "__main__":
    ip = ip_local()
    print("=" * 56)
    print("  TITO BURGER · MarketPOS")
    print(f"  En esta computadora:  http://localhost:{PORT}")
    print(f"  En la red del local:  http://{ip}:{PORT}")
    print(f"  Personal:             http://{ip}:{PORT}/login")
    print("=" * 56)
    try:
        from waitress import serve
        serve(app, host="0.0.0.0", port=PORT, threads=8)
    except ImportError:
        app.run(host="0.0.0.0", port=PORT, threaded=True, debug=False)
