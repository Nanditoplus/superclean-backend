const express = require('express');
const router = express.Router();
const { sequelize } = require('../database'); // El puente a PostgreSQL

// 🚀 RUTA: Registrar un nuevo usuario (Cliente, Colaborador o Admin)
// Dirección: http://localhost:5000/api/usuarios/registro
router.post('/registro', async (req, res) => {
    const { correo, contrasena, rol, nombres, apellidos, telefono, dni, precio_hora, cci } = req.body;

    // 1. Validación de campos básicos de usuario
    if (!correo || !contrasena || !rol || !nombres || !apellidos || !dni) {
        return res.status(400).json({ 
            exito: false, 
            mensaje: 'Por favor, completa todos los campos obligatorios del usuario.' 
        });
    }

    // Iniciamos una Transacción para asegurar que no se queden datos a medias
    const t = await sequelize.transaction();

    try {
        // 2. Insertar en la tabla global de 'usuarios'
        const [nuevoUsuario] = await sequelize.query(`
            INSERT INTO usuarios (correo, contrasena, rol, nombres, apellidos, telefono, dni)
            VALUES (:correo, :contrasena, :rol, :nombres, :apellidos, :telefono, :dni)
            RETURNING id, correo, rol;
        `, {
            replacements: { correo, contrasena, rol, nombres, apellidos, telefono, dni },
            type: sequelize.QueryTypes.INSERT,
            transaction: t
        });

        const usuarioId = nuevoUsuario[0].id;

        // 3. SEPARACIÓN DE FILTROS POR ROL CON NOMBRES EXACTOS DE PGADMIN
        if (rol === 'colaborador') {
            // Perfil de Trabajo (Se usa 'usuario_id' y 'precio_por_hora')
            const pagoHora = precio_hora || 15.00;
            await sequelize.query(`
                INSERT INTO colaboradores (usuario_id, precio_por_hora, cci_bancario, estado_verificacion)
                VALUES (:usuario_id, :precio_por_hora, :cci_bancario, 'pendiente');
            `, {
                replacements: { usuario_id: usuarioId, precio_por_hora: pagoHora, cci_bancario: cci || null },
                type: sequelize.QueryTypes.INSERT,
                transaction: t
            });
            
        } else if (rol === 'cliente') {
            // Perfil de Cliente (Se usa 'usuario_id')
            await sequelize.query(`
                INSERT INTO clientes (usuario_id)
                VALUES (:usuario_id);
            `, {
                replacements: { usuario_id: usuarioId },
                type: sequelize.QueryTypes.INSERT,
                transaction: t
            });
        }

        // Si todo salió perfecto, guardamos los cambios definitivamente
        await t.commit();

        res.status(201).json({
            exito: true,
            mensaje: `¡${rol.toUpperCase()} registrado con éxito en SuperClean!`,
            usuario: {
                id: usuarioId,
                correo,
                rol,
                nombres
            }
        });

    } catch (error) {
        // Si algo falló, deshacemos todo para mantener limpia la base de datos
        await t.rollback();
        console.error('Error en el registro controlado:', error);
        
        if (error.name === 'SequelizeUniqueConstraintError' || error.message.includes('unique')) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El correo electrónico o el DNI ya se encuentran registrados.'
            });
        }

        res.status(500).json({
            exito: false,
            mensaje: 'Hubo un error interno en el servidor al procesar el registro.'
        });
    }
});

module.exports = router;