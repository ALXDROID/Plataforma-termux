
const express = require('express');
const conexion = require('./database');
const path = require('path');
const app = express();
const PUERTO = 3000;


app.use(express.json());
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

// Iniciar servidor
app.listen(PUERTO, () => {
    console.log(`Servidor activo en http://localhost:${PUERTO}`);
});
