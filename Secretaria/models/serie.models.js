const {DataTypes} = require('sequelize');
const sequelize = require('../config/bd');

const Serie = sequelize.define(
    'Serie',
    {
        ano: {
            type: DataTypes.INTEGER,
        },
        turma: {
            type: DataTypes.STRING,
        },
    },
    {
        tableName: 'Serie',
        timestamps: true
    }
);

module.exports = Serie;  