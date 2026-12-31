CREATE TABLE pedidos (
  id TEXT PRIMARY KEY,
  numero INTEGER NOT NULL UNIQUE,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente','pagado','enviado','expirado','cancelado')),
  sesion TEXT UNIQUE,
  pago TEXT,
  pais TEXT NOT NULL,
  subtotal INTEGER NOT NULL, -- centavos MXN
  envio INTEGER NOT NULL,
  total INTEGER NOT NULL,
  nombre TEXT, correo TEXT, telefono TEXT, direccion TEXT,
  guia TEXT,
  creado INTEGER NOT NULL, -- segundos Unix
  expira INTEGER NOT NULL,
  pagado INTEGER
);
CREATE INDEX pedidos_estado ON pedidos (estado, creado);

CREATE TABLE articulos (
  pedido TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto TEXT NOT NULL,
  nombre TEXT NOT NULL,
  opciones TEXT NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio INTEGER NOT NULL
);
CREATE INDEX articulos_pedido ON articulos (pedido);
CREATE INDEX articulos_producto ON articulos (producto);

-- Piezas que quedan por vender, contadas desde "desde". Sin fila = sin límite.
CREATE TABLE inventario (
  producto TEXT PRIMARY KEY,
  piezas INTEGER NOT NULL CHECK (piezas >= 0),
  desde INTEGER NOT NULL
);
