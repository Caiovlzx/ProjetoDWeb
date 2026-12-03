const sequelize = require('../config/bd');

const Discente = require('./discente.models');
const Duvidas = require('./duvidas.models');
const Servidor = require('./servidor.models');
const Solicitacao = require('./solicitacao.models');
const Serie = require('./serie.models');
const Area = require('./area.models');

// 1-N
Discente.hasMany(Duvidas, {
  foreignKey: 'discenteId',
  as: 'duvidas'
});

Duvidas.belongsTo(Discente, {
  foreignKey: 'discenteId',
  as: 'discente'
});

// N-N
Servidor.belongsToMany(Area, {
  through: 'ServidorArea',
  foreignKey: 'servidorId',
  as: 'areas'
});

Area.belongsToMany(Servidor, {
  through: 'ServidorArea',
  foreignKey: 'areaId',
  as: 'servidores'
});


//1-1