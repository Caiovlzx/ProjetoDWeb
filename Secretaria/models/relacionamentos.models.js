

const sequelize = require('../config/bd');

const Discente = require('./discente.models');
const Duvidas = require('./duvidas.models');
const Servidor = require('./servidor.models');
const Solicitacao = require('./solicitacao.models');
const Serie = require('./serie.models');
const Area = require('./area.models');
const CarteiraEstudantil = require('./carteiraestudantil.models');

// 1-N
Discente.hasMany(Duvidas, {
  foreignKey: 'discenteId',
  as: 'duvidas'
});

Duvidas.belongsTo(Discente, {
  foreignKey: 'discenteId',
  as: 'discente'
});

Discente.hasMany(Solicitacao, {
  foreignKey: 'discenteId',
  as: 'solicitacoes',
  onDelete: 'CASCADE'
});

Solicitacao.belongsTo(Discente, {
  foreignKey: 'discenteId',
  as: 'discenteCadastro',
  onDelete: 'CASCADE'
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

// 1-1
Discente.hasOne(CarteiraEstudantil, {
  foreignKey: 'discenteId',
  as: 'carteiraEstudantil'
});

CarteiraEstudantil.belongsTo(Discente, {
  foreignKey: 'discenteId',
  as: 'discente'
});