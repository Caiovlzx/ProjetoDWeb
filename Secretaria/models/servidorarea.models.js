const {DataTypes} = require('sequelize');
const sequelize = require('../config/bd');

const ServidorArea = sequelize.define(
    'ServidorArea',
    {
        servidorId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            references: { model: 'Servidor', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        },
        areaId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            references: { model: 'Area', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        }
    },
    {
        tableName: 'ServidorArea',
        timestamps: true
    }
);

module.exports = ServidorArea;
