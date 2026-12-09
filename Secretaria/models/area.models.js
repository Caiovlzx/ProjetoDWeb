const {DataTypes} = require('sequelize');
const sequelize = require('../config/bd');

const Area = sequelize.define(
    'Area',
    {
        nome: {
            type: DataTypes.STRING,
        },
    },
    {
        tableName: 'Area',
        timestamps: true
    }
);

module.exports = Area;