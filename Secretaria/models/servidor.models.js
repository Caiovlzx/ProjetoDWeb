const {DataTypes} = require('sequelize');
const sequelize = require('../config/bd');

const Servidor = sequelize.define(
    'Servidor',
    {
        nome: {
            type: DataTypes.STRING,
        },
        idade: {
            type: DataTypes.INTEGER,
        },
        codigo: {
            type: DataTypes.STRING,
            unique: true,
        },
        email: {
            type: DataTypes.STRING,
        },
    },
    {
        tableName: 'Servidor',
        timestamps: true
    }
);

module.exports = Servidor;  