require('dotenv').config();

const bcrypt = require('bcrypt');
const sequelize = require('./config/bd');
const Discente = require('./models/discente.models');

async function criarDiscente() {
    try {
        await sequelize.sync();

        const senhateste1 = await bcrypt.hash('123456', 10);

        await Discente.create({
            nome: 'Pedro',
            idade: 15,
            email: 'pedro1@teste.com',
            matricula: '243568',
            curso: 'TDS',
            senha: senhateste1
        });

        console.log('Discente criado com sucesso!');
    } catch (erro) {
        console.error('Erro ao criar discente:', erro);
    } finally {
        await sequelize.close();
    }
}

criarDiscente();