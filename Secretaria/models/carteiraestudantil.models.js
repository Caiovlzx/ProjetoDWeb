const {DataTypes} = require('sequelize');
const sequelize = require('../config/bd');

const CarteiraEstudantil = sequelize.define(
    'CarteiraEstudantil',
    {
        numeroDeSerie: {
            type: DataTypes.STRING,
            unique: true,
        },
        anoDeEmissao: {
            type: DataTypes.INTEGER,
        },
        discenteId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
        },
    },
    {
        tableName: 'CarteiraEstudantil',
        timestamps: true
    }
);

module.exports = CarteiraEstudantil;