// 1. IMPORTACIONES
const express = require('express');
const { conectarDB } = require('./database'); 
const rutasUsuarios = require('./routes/usuarios'); // Importamos la nueva ruta

// 2. CONFIGURACIONES
const app = express();
const PORT = 5000;

// MEDIADOR GLOBAL: Permite que el servidor pueda leer los textos (JSON) que le envíen los usuarios
app.use(express.json());

// 3. ACTIVACIÓN DEL PUENTE BASE DE DATOS
conectarDB();

// 4. RUTAS
// Conectamos las rutas de usuarios y le ponemos un prefijo profesional '/api/usuarios'
app.use('/api/usuarios', rutasUsuarios);

app.get('/', (req, res) => {
    res.send('¡Hola Jimmy! El cerebro del Backend de SuperClean está vivo, ordenado y conectado a la Base de Datos.');
});

// 5. ENCENDIDO
app.listen(PORT, () => {
    console.log(`Servidor de SuperClean corriendo con éxito en el puerto ${PORT}`);
});