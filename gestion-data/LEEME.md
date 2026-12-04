# Gestión (gestion-236ef9.html): reglas para todas las sesiones

Pantallas: #rgp (Características del RGP), #sustitutos, #activos y, del pedido a proveedor (ver pedido/LEEME.md): #piezas, #listas, #reportes, #reglas, #descontinuados, #pedido, #aprobacion. Las fotos salen del LINK IMAGEN del RGP (mlstatic).

## Dónde vive cada dato
- gestion-data/rgp.json: CARACTERISTICAS + BODEGA del RGP NUEVO 05-10-26 (base). Llave = NUMERO DE PRODUCTO.
- Hoja compartida (la misma de las palomitas, sync-config.js), clave fx-gm-rgp: registro de cambios y altas (quién, cuándo, antes, después, motivo, estado pendiente/aprobado/rechazado).
- gestion-data/sust.json: sustitutos confirmados + hoja "Sustitutos para reparto" y "ALESSIA en 0 sin sustituto" del último pedido.
- gestion-data/activos.json: ACTIVOS_EMPRESA y OPINIONES_ACTIVOS_EMPRESA.

## Reglas
1. Cualquier sesión que necesite características (pedido, reparto, envíos, página) usa gm_rgp.vigentes(); nunca un RGP viejo ni un pickle.
2. Un cambio de características se registra con gm_rgp.registrar(...): queda pendiente. Solo se marca aprobado si Angel lo autorizó en el chat. Nunca se edita rgp.json a mano para un cambio puntual.
3. Cada sustituto que usa un pedido se registra solo en sust.json al calcularlo (calc_pedido.py llama a pedido/registrar_sust.py: "Sustitutos confirmados" + "Sustitutos para reparto" con nota "pedido N"; verificación "Sustitutos usados registrados en la lista de la página"). Desde el 4-dic (Angel): ningún sustituto vive solo en un archivo del pedido. La sesión de pedidos sube DV en la página y hace commit el mismo día.
7. El reparto toma el código de cada publicación de la página (Características/Piezas), nunca del último envío; lo que salió antes con otro código queda como alterno aceptado (4-dic, Angel).
4. Los envíos y repartos asignan la pieza del sustituto a la publicación de "Sustitutos para reparto"; el código de la publicación no se cambia.
5. Consolidación: cada noche la tarea programada aplica los cambios aprobados a rgp.json (deja el registro intacto) y publica.
6. Aprobar desde la página: el equipo de Angel se marca abriendo gestion-236ef9.html#direccion una vez. No es un candado de seguridad (la página no tiene usuarios); el candado real llega con Motofix.

8. (4-dic-2026) Retiros de stock antiguo: base en gestion-data/retiros.json (retiros.py), pantalla "Retiros" de la página. Los productos de los últimos 3 retiros se piden y se mandan con mesura: con stock 0 en Full, 1 sola unidad; si no, pedido ≤ venta de 30 días y reparto ≤ 30 días de venta, sin pasadas extra, sin venta estimada por falta de stock. Los que salieron de Full van en activos_bajas.json. Cada retiro nuevo se agrega con: python3 retiros.py nuevo --retiro <número ML> --fecha AAAA-MM-DD --cargos <Excel de cargos usado> --planificacion <Planificación del día> --costo <$> --excluir <códigos que ML no dejó retirar> (clasifica sale/sigue y da de baja en Productos activos los que salen).
