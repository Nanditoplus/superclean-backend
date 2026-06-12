const { Sequelize } = require('sequelize');

// Configuramos la conexión a PostgreSQL con tus credenciales
const sequelize = new Sequelize('postgres', 'postgres', 'Sup3rcl34n', {
    host: 'localhost',
    dialect: 'postgres',
    port: 5432,
    logging: false // Mantiene la terminal limpia de líneas SQL innecesarias
});

// Función para verificar que el puente siga fuerte
const conectarDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('🚀 ¡Conexión exitosa a la base de datos PostgreSQL de SuperClean!');
    } catch (error) {
        console.error('❌ Error crítico al conectar a la base de datos:', error);
    }
};

module.exports = { sequelize, conectarDB };