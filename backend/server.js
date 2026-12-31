require('dotenv').config();
const { enviarCorreo } = require('./services/email');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const express = require('express');
const conexion = require('./database');
const path = require('path');
const app = express();
const PUERTO = 3000;

const JWT_SECRET = process.env.JWT_SECRET;
if (!process.env.RESEND_API_KEY) {
    throw new Error('Falta configurar RESEND_API_KEY en el archivo .env');
}
if (!JWT_SECRET) {
    throw new Error('Falta configurar JWT_SECRET en el archivo .env');
}
app.use(express.json());
console.log('CARPETA BACKEND:', __dirname);
console.log(
    'CARPETA UPLOADS:',
    path.join(__dirname, 'uploads')
);

app.use('/productos', (req, res) => {
    res.send('RUTA DE PRUEBA FUNCIONANDO');
});
// Servir imágenes y archivos públicos
//app.use('/uploads', express.static('uploads'));
app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);
// Página principal
app.get('/', (req, res) => {
    res.send('¡Nuestra plataforma está funcionando!');
});

// Estado del servidor
app.get('/api/estado', (req, res) => {
    res.json({
        proyecto: 'Nuestra Plataforma',
        servidor: 'Node.js + Express',
        baseDatos: 'MySQL',
        estado: 'Funcionando',
        version: '1.0.0'
    });
});

// Consultar todos los productos
app.get('/api/productos', async (req, res) => {
    try {
        const [productos] = await conexion.query(`
            SELECT
                p.id,
                p.sku,
                p.nombre,
                p.descripcion,
                p.imagen,
                c.nombre AS categoria,
                p.precio,
                p.stock
            FROM productos p
            INNER JOIN categorias c
                ON p.categoria_id = c.id
            WHERE p.activo = TRUE
            ORDER BY p.id ASC
        `);

        res.json(productos);

    } catch (error) {
        console.error('Error al consultar productos:', error.message);

        res.status(500).json({
            error: 'No fue posible consultar los productos'
        });
    }
});

// Consultar un producto por su ID
app.get('/api/productos/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'ID de producto inválido'
            });
        }

        const [productos] = await conexion.query(`
            SELECT
                p.id,
                p.sku,
                p.nombre,
                p.descripcion,
                p.imagen,
                c.nombre AS categoria,
                p.precio,
                p.stock
            FROM productos p
            INNER JOIN categorias c
                ON p.categoria_id = c.id
            WHERE p.id = ? AND p.activo = TRUE
        `, [id]);

        if (productos.length === 0) {
            return res.status(404).json({
                error: 'Producto no encontrado'
            });
        }

        res.json(productos[0]);

    } catch (error) {
        console.error('Error al consultar producto:', error.message);

        res.status(500).json({
            error: 'No fue posible consultar el producto'
        });
    }
});

// Registrar un pedido
app.post('/api/pedidos', autenticarClienteOpcional, async (req, res) => {
    const { cliente, entrega, items } = req.body;

    // Validar datos del comprador
    if (
        !cliente ||
        !cliente.nombre ||
        !cliente.email ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            error: 'Faltan datos del comprador o productos.'
        });
    }

    if (
        typeof cliente.nombre !== 'string' ||
        typeof cliente.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email)
    ) {
        return res.status(400).json({
            error: 'Los datos del comprador no son válidos.'
        });
    }

    if (items.length > 50) {
        return res.status(400).json({
            error: 'El pedido supera el máximo de productos permitidos.'
        });
    }

    // Agrupar productos repetidos
    const cantidades = new Map();

    for (const item of items) {
        const id = Number(item.producto_id);
        const cantidad = Number(item.cantidad);

        if (
            !Number.isSafeInteger(id) ||
            id <= 0 ||
            !Number.isSafeInteger(cantidad) ||
            cantidad <= 0 ||
            cantidad > 1000
        ) {
            return res.status(400).json({
                error: 'Hay productos o cantidades inválidas.'
            });
        }

        cantidades.set(
            id,
            (cantidades.get(id) || 0) + cantidad
        );
    }

    if ([...cantidades.values()].some(c => c > 1000)) {
        return res.status(400).json({
            error: 'La cantidad solicitada supera el límite permitido.'
        });
    }

    let conexion;
    let transaccionIniciada = false;

    try {
        conexion = await require('./database').getConnection();

        await conexion.beginTransaction();
        transaccionIniciada = true;

        const ids = [...cantidades.keys()].sort((a, b) => a - b);

        // Consultar y bloquear productos para evitar sobreventa
        const [productos] = await conexion.query(`
            SELECT
                id,
                sku,
                nombre,
                precio,
                stock,
                activo
            FROM productos
            WHERE id IN (?) AND activo = TRUE
            ORDER BY id
            FOR UPDATE
        `, [ids]);

        if (productos.length !== ids.length) {
            await conexion.rollback();
            transaccionIniciada = false;

            return res.status(404).json({
                error: 'Uno o más productos no están disponibles.'
            });
        }

        let subtotal = 0;

        const detalles = [];

        for (const producto of productos) {
            const cantidad = cantidades.get(producto.id);

            if (producto.stock < cantidad) {
                await conexion.rollback();
                transaccionIniciada = false;

                return res.status(409).json({
                    error: `Stock insuficiente para ${producto.nombre}.`,
                    stock_disponible: producto.stock,
                    cantidad_solicitada: cantidad
                });
            }

            const precio = Number(producto.precio);
            const importe = Math.round(precio * cantidad * 100) / 100;

            subtotal += importe;

            detalles.push({
                producto,
                cantidad,
                importe
            });
        }

        subtotal = Math.round(subtotal * 100) / 100;

        // Por ahora el envío y descuento son cero
        const costoEnvio = 0;
        const descuento = 0;
        const total = subtotal + costoEnvio - descuento;

        // Generar número único del pedido
        const numeroPedido =
            `PED-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        const datosEntrega = entrega || {};

      // Crear cabecera del pedido
const [resultadoPedido] = await conexion.execute(`
    INSERT INTO pedidos (
        numero_pedido,
        cliente_id,
        nombre_cliente,
        email,
        telefono,
        direccion,
        comuna,
        ciudad,
        region,
        codigo_postal,
        notas,
        estado,
        estado_pago,
        subtotal,
        costo_envio,
        descuento,
        total,
        moneda
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`, [
    numeroPedido,
    req.clienteId,
    cliente.nombre.trim(),
    cliente.email.trim().toLowerCase(),
    cliente.telefono || null,
    datosEntrega.direccion || null,
    datosEntrega.comuna || null,
    datosEntrega.ciudad || null,
    datosEntrega.region || null,
    datosEntrega.codigo_postal || null,
    datosEntrega.notas || null,
    'pendiente',
    'pendiente',
    subtotal,
    costoEnvio,
    descuento,
    total,
    'CLP'
]);

        const pedidoId = resultadoPedido.insertId;

        // Registrar productos y reservar stock
        for (const detalle of detalles) {
            const { producto, cantidad, importe } = detalle;

            await conexion.execute(`
                INSERT INTO pedido_detalle (
                    pedido_id,
                    producto_id,
                    sku,
                    nombre_producto,
                    precio_unitario,
                    cantidad,
                    subtotal
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
                pedidoId,
                producto.id,
                producto.sku,
                producto.nombre,
                producto.precio,
                cantidad,
                importe
            ]);

            await conexion.execute(`
                UPDATE productos
                SET stock = stock - ?
                WHERE id = ? AND stock >= ?
            `, [
                cantidad,
                producto.id,
                cantidad
            ]);
        }

        await conexion.commit();
        transaccionIniciada = false;

        res.status(201).json({
            mensaje: 'Pedido registrado correctamente.',
            pedido: {
                id: pedidoId,
                numero: numeroPedido,
                subtotal,
                total,
                estado: 'pendiente',
                estado_pago: 'pendiente'
            }
        });

    } catch (error) {
        if (conexion && transaccionIniciada) {
            await conexion.rollback();
        }

        console.error('Error al registrar pedido:', error);

        res.status(500).json({
            error: 'No fue posible registrar el pedido.'
        });

    } finally {
        if (conexion) {
            conexion.release();
        }
    }
});

/* =====================================
   REGISTRO DE CLIENTES
===================================== */

app.post('/api/clientes/registro', async (req, res) => {
    try {
        const { nombre, email, password, telefono } = req.body;

        // Validar campos obligatorios
        if (!nombre || !email || !password) {
            return res.status(400).json({
                error: 'Nombre, correo y contraseña son obligatorios.'
            });
        }

        const nombreLimpio = nombre.trim();
        const emailLimpio = email.trim().toLowerCase();

        if (
            typeof nombre !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                error: 'Los datos enviados no son válidos.'
            });
        }

        if (nombreLimpio.length < 2 || nombreLimpio.length > 150) {
            return res.status(400).json({
                error: 'El nombre debe tener entre 2 y 150 caracteres.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
            return res.status(400).json({
                error: 'El correo electrónico no es válido.'
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                error: 'La contraseña debe tener entre 8 y 72 caracteres.'
            });
        }

        // Comprobar si el correo ya existe
        const [existentes] = await conexion.execute(
            'SELECT id FROM clientes WHERE email = ? LIMIT 1',
            [emailLimpio]
        );

        if (existentes.length > 0) {
            return res.status(409).json({
                error: 'Este correo ya está registrado.'
            });
        }

        // Proteger contraseña
        const passwordHash = await bcrypt.hash(password, 12);

        // Crear cliente
        const [resultado] = await conexion.execute(`
            INSERT INTO clientes (
                nombre,
                email,
                password_hash,
                telefono
            )
            VALUES (?, ?, ?, ?)
        `, [
            nombreLimpio,
            emailLimpio,
            passwordHash,
            telefono ? String(telefono).trim() : null
        ]);

        // Crear token de autenticación
        const token = jwt.sign(
            { id: resultado.insertId },
            JWT_SECRET,
            { expiresIn: '2h', issuer: 'plataforma' }
        );

        res.status(201).json({
            mensaje: 'Cuenta creada correctamente.',
            token,
            cliente: {
                id: resultado.insertId,
                nombre: nombreLimpio,
                email: emailLimpio
            }
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Este correo ya está registrado.'
            });
        }

        console.error('Error al registrar cliente:', error);

        res.status(500).json({
            error: 'No fue posible registrar la cuenta.'
        });
    }
});

/* =====================================
   INICIO DE SESIÓN DE CLIENTES
===================================== */

app.post('/api/clientes/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar datos
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Correo y contraseña son obligatorios.'
            });
        }

        const emailLimpio = email.trim().toLowerCase();

        // Buscar cliente
        const [clientes] = await conexion.execute(`
            SELECT
                id,
                nombre,
                email,
                password_hash,
                activo
            FROM clientes
            WHERE email = ?
            LIMIT 1
        `, [emailLimpio]);

        if (clientes.length === 0 || !clientes[0].activo) {
            return res.status(401).json({
                error: 'Correo o contraseña incorrectos.'
            });
        }

        const cliente = clientes[0];

        // Comparar contraseña con el hash almacenado
        const passwordValida = await bcrypt.compare(
            password,
            cliente.password_hash
        );

        if (!passwordValida) {
            return res.status(401).json({
                error: 'Correo o contraseña incorrectos.'
            });
        }

        // Generar JWT
        const token = jwt.sign(
            { id: cliente.id },
            JWT_SECRET,
            {
                expiresIn: '2h',
                issuer: 'plataforma'
            }
        );

        // Responder sin exponer el hash
        res.json({
            mensaje: 'Inicio de sesión correcto.',
            token,
            cliente: {
                id: cliente.id,
                nombre: cliente.nombre,
                email: cliente.email
            }
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        res.status(500).json({
            error: 'No fue posible iniciar sesión.'
        });
    }
});

/* =====================================
   AUTENTICACIÓN JWT
===================================== */

function autenticarCliente(req, res, next) {
    const autorizacion = req.headers.authorization;

    if (!autorizacion || !autorizacion.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Debes iniciar sesión para continuar.'
        });
    }

    const token = autorizacion.substring(7).trim();

    try {
        const datos = jwt.verify(token, JWT_SECRET, {
            issuer: 'plataforma'
        });

        req.clienteId = datos.id;

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Sesión inválida o expirada.'
        });
    }
}
/* =====================================
   AUTENTICACIÓN JWT OPCIONAL
   Permite clientes registrados e invitados
===================================== */

function autenticarClienteOpcional(req, res, next) {
    const autorizacion = req.headers.authorization;

    // Si no viene token, continúa como invitado
    if (!autorizacion) {
        req.clienteId = null;
        return next();
    }

    // Si viene un encabezado incorrecto, rechazar
    if (!autorizacion.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Formato de autenticación inválido.'
        });
    }

    const token = autorizacion.substring(7).trim();

    try {
        const datos = jwt.verify(token, JWT_SECRET, {
            issuer: 'plataforma'
        });

        req.clienteId = datos.id;
        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Sesión inválida o expirada.'
        });
    }
}
/* =====================================
   HISTORIAL DE PEDIDOS DEL CLIENTE
===================================== */

app.get('/api/clientes/mis-pedidos', autenticarCliente, async (req, res) => {
    try {
        const [pedidos] = await conexion.execute(`
            SELECT
                id,
                numero_pedido,
                estado,
                estado_pago,
                subtotal,
                costo_envio,
                descuento,
                total,
                moneda,
                fecha_creacion
            FROM pedidos
            WHERE cliente_id = ?
            ORDER BY fecha_creacion DESC
        `, [req.clienteId]);

        res.json({
            cantidad: pedidos.length,
            pedidos
        });

    } catch (error) {
        console.error('Error al consultar pedidos:', error);

        res.status(500).json({
            error: 'No fue posible consultar tus pedidos.'
        });
    }
});
/* =====================================
   CONSULTAR PERFIL DEL CLIENTE
===================================== */

app.get('/api/clientes/perfil', autenticarCliente, async (req, res) => {
    try {
        const [clientes] = await conexion.execute(`
            SELECT
                id,
                nombre,
                email,
                telefono,
                fecha_creacion
            FROM clientes
            WHERE id = ? AND activo = TRUE
            LIMIT 1
        `, [req.clienteId]);

        if (clientes.length === 0) {
            return res.status(404).json({
                error: 'Cliente no encontrado.'
            });
        }

        res.json({
            cliente: clientes[0]
        });

    } catch (error) {
        console.error('Error al consultar perfil:', error);

        res.status(500).json({
            error: 'No fue posible consultar el perfil.'
        });
    }
});

/* =====================================
   ACTUALIZAR PERFIL DEL CLIENTE
===================================== */

app.put('/api/clientes/perfil', autenticarCliente, async (req, res) => {
    try {
        const { nombre, email, telefono } = req.body;

        // Validar campos obligatorios
        if (!nombre || !email) {
            return res.status(400).json({
                error: 'El nombre y el correo electrónico son obligatorios.'
            });
        }

        const nombreLimpio = nombre.trim();
        const emailLimpio = email.trim().toLowerCase();
        const telefonoLimpio = telefono ? telefono.trim() : null;

        if (nombreLimpio.length < 2 || nombreLimpio.length > 150) {
            return res.status(400).json({
                error: 'El nombre debe tener entre 2 y 150 caracteres.'
            });
        }

        if (emailLimpio.length > 180 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
            return res.status(400).json({
                error: 'El correo electrónico no es válido.'
            });
        }

        if (telefonoLimpio && telefonoLimpio.length > 30) {
            return res.status(400).json({
                error: 'El teléfono no puede superar los 30 caracteres.'
            });
        }

        // Actualizar únicamente al cliente autenticado
        const [resultado] = await conexion.execute(`
            UPDATE clientes
            SET
                nombre = ?,
                email = ?,
                telefono = ?
            WHERE id = ? AND activo = TRUE
        `, [
            nombreLimpio,
            emailLimpio,
            telefonoLimpio,
            req.clienteId
        ]);

        if (resultado.affectedRows === 0) {
            const [clientes] = await conexion.execute(`
                SELECT id
                FROM clientes
                WHERE id = ? AND activo = TRUE
                LIMIT 1
            `, [req.clienteId]);

            if (clientes.length === 0) {
                return res.status(404).json({
                    error: 'Cliente no encontrado.'
                });
            }
        }

        // Recuperar los datos actualizados
        const [clientesActualizados] = await conexion.execute(`
            SELECT id, nombre, email, telefono, fecha_creacion
            FROM clientes
            WHERE id = ?
            LIMIT 1
        `, [req.clienteId]);

        res.json({
            mensaje: 'Perfil actualizado correctamente.',
            cliente: clientesActualizados[0]
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Ese correo electrónico ya está registrado.'
            });
        }

        console.error('Error al actualizar perfil:', error);

        res.status(500).json({
            error: 'No fue posible actualizar el perfil.'
        });
    }
});

/* =====================================
   CAMBIAR CONTRASEÑA DEL CLIENTE
===================================== */

app.put('/api/clientes/cambiar-password', autenticarCliente, async (req, res) => {
    try {
        const { passwordActual, passwordNueva } = req.body;

        if (!passwordActual || !passwordNueva) {
            return res.status(400).json({
                error: 'Debes ingresar la contraseña actual y la nueva.'
            });
        }

        if (typeof passwordActual !== 'string' ||
            typeof passwordNueva !== 'string') {
            return res.status(400).json({
                error: 'Las contraseñas deben ser texto válido.'
            });
        }

        if (passwordNueva.length < 8) {
            return res.status(400).json({
                error: 'La nueva contraseña debe tener al menos 8 caracteres.'
            });
        }

        if (Buffer.byteLength(passwordNueva, 'utf8') > 72) {
            return res.status(400).json({
                error: 'La nueva contraseña supera el límite permitido.'
            });
        }

        // Buscar al cliente autenticado
        const [clientes] = await conexion.execute(`
            SELECT id, password_hash
            FROM clientes
            WHERE id = ? AND activo = TRUE
            LIMIT 1
        `, [req.clienteId]);

        if (clientes.length === 0) {
            return res.status(404).json({
                error: 'Cliente no encontrado.'
            });
        }

        // Comprobar contraseña actual
        const contraseñaCorrecta = await bcrypt.compare(
            passwordActual,
            clientes[0].password_hash
        );

        if (!contraseñaCorrecta) {
            return res.status(401).json({
                error: 'La contraseña actual es incorrecta.'
            });
        }

        // Generar nuevo hash
        const nuevoHash = await bcrypt.hash(passwordNueva, 12);

        // Actualizar contraseña
        await conexion.execute(`
            UPDATE clientes
            SET password_hash = ?
            WHERE id = ? AND activo = TRUE
        `, [nuevoHash, req.clienteId]);

        res.json({
            mensaje: 'Contraseña actualizada correctamente.'
        });

    } catch (error) {
        console.error('Error al cambiar contraseña:', error);

        res.status(500).json({
            error: 'No fue posible cambiar la contraseña.'
        });
    }
});

/* =====================================
   SOLICITAR RECUPERACIÓN DE CONTRASEÑA
===================================== */

app.post('/api/clientes/solicitar-recuperacion', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json({
                error: 'Debes ingresar un correo electrónico válido.'
            });
        }

        const emailLimpio = email.trim().toLowerCase();

        if (
            emailLimpio.length > 180 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)
        ) {
            return res.status(400).json({
                error: 'El correo electrónico no es válido.'
            });
        }

        // Buscar cliente activo
        const [clientes] = await conexion.execute(`
            SELECT id, email
            FROM clientes
            WHERE email = ? AND activo = TRUE
            LIMIT 1
        `, [emailLimpio]);

        // Respuesta genérica para no revelar si existe la cuenta
        if (clientes.length === 0) {
            return res.json({
                mensaje: 'Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.'
            });
        }

        const cliente = clientes[0];

        // Invalidar solicitudes anteriores pendientes
        await conexion.execute(`
            UPDATE recuperacion_password
            SET utilizado = TRUE
            WHERE cliente_id = ? AND utilizado = FALSE
        `, [cliente.id]);

        // Generar token aleatorio y guardar solamente su hash
        const token = crypto.randomBytes(32).toString('hex');

        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Validez de 30 minutos
        const expiracion = new Date(Date.now() + 30 * 60 * 1000);

        await conexion.execute(`
            INSERT INTO recuperacion_password (
                cliente_id,
                token_hash,
                fecha_expiracion
            )
            VALUES (?, ?, ?)
        `, [
            cliente.id,
            tokenHash,
            expiracion
        ]);

        // Construir enlace de recuperación
        const enlace = `http://localhost:5173/restablecer-password?token=${token}`;

        // Enviar correo
        await enviarCorreo({
            destinatario: cliente.email,
            asunto: 'Recuperación de contraseña - PLATAFORMA',
            html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
                    <h2>Recuperación de contraseña</h2>

                    <p>Recibimos una solicitud para restablecer tu contraseña.</p>

                    <p>Haz clic en el siguiente enlace:</p>

                    <p>
                        <a href="${enlace}"
                           style="background:#2563eb;color:white;padding:12px 20px;
                           text-decoration:none;border-radius:6px;display:inline-block">
                            Restablecer contraseña
                        </a>
                    </p>

                    <p>Este enlace vence en 30 minutos y solo puede utilizarse una vez.</p>

                    <p>Si no solicitaste este cambio, ignora este mensaje.</p>
                </div>
            `
        });

        res.json({
            mensaje: 'Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.'
        });

    } catch (error) {
        console.error('Error en recuperación de contraseña:', error);

        res.status(500).json({
            error: 'No fue posible procesar la solicitud.'
        });
    }
});

/* =====================================
   RESTABLECER CONTRASEÑA
===================================== */

app.post('/api/clientes/restablecer-password', async (req, res) => {
    const { token, passwordNueva } = req.body;

    // Validar datos recibidos
    if (
        !token ||
        typeof token !== 'string' ||
        !passwordNueva ||
        typeof passwordNueva !== 'string'
    ) {
        return res.status(400).json({
            error: 'Debes proporcionar el token y la nueva contraseña.'
        });
    }

    if (passwordNueva.length < 8) {
        return res.status(400).json({
            error: 'La contraseña debe tener al menos 8 caracteres.'
        });
    }

    if (Buffer.byteLength(passwordNueva, 'utf8') > 72) {
        return res.status(400).json({
            error: 'La contraseña es demasiado larga.'
        });
    }

    let conexionTransaccion;

    try {
        // Calcular hash del token recibido
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Obtener conexión para transacción
        conexionTransaccion = await conexion.getConnection();

        await conexionTransaccion.beginTransaction();

        // Buscar y bloquear token válido
        const [registros] = await conexionTransaccion.execute(`
            SELECT id, cliente_id
            FROM recuperacion_password
            WHERE token_hash = ?
              AND utilizado = FALSE
              AND fecha_expiracion > NOW()
            LIMIT 1
            FOR UPDATE
        `, [tokenHash]);

        if (registros.length === 0) {
            await conexionTransaccion.rollback();

            return res.status(400).json({
                error: 'El enlace es inválido, ha expirado o ya fue utilizado.'
            });
        }

        const recuperacion = registros[0];

        // Generar nuevo hash de contraseña
        const passwordHash = await bcrypt.hash(passwordNueva, 12);

        // Actualizar contraseña del cliente
        await conexionTransaccion.execute(`
            UPDATE clientes
            SET password_hash = ?
            WHERE id = ?
        `, [
            passwordHash,
            recuperacion.cliente_id
        ]);

        // Marcar token como utilizado
        await conexionTransaccion.execute(`
            UPDATE recuperacion_password
            SET utilizado = TRUE
            WHERE id = ?
        `, [recuperacion.id]);

        await conexionTransaccion.commit();

        res.json({
            mensaje: 'Tu contraseña fue restablecida correctamente.'
        });

    } catch (error) {
        if (conexionTransaccion) {
            await conexionTransaccion.rollback();
        }

        console.error('Error al restablecer contraseña:', error);

        res.status(500).json({
            error: 'No fue posible restablecer la contraseña.'
        });

    } finally {
        if (conexionTransaccion) {
            conexionTransaccion.release();
        }
    }
});

// Iniciar servidor
app.listen(PUERTO, () => {
    console.log(`Servidor activo en http://localhost:${PUERTO}`);
});
