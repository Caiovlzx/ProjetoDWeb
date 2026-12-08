const express = require('express');
const router = express.Router();
const Discente = require('../models/discente.models');
const Serie = require('../models/serie.models');
const Duvidas = require('../models/duvidas.models');
const Solicitacao = require('../models/solicitacao.models');

const { autenticado } = require('../middlewares/auth');

router.use(autenticado);

router.get('/', (req, res) => {
  res.render('logindiscente', { pageTitle: 'Login' });
});

router.get('/discente', (req, res) => {
  res.render('discente', { pageTitle: 'Página de Discente' });
});

router.get('/discente/criaslc', async (req, res) => {
  res.render('criarsolicitacoes', { pageTitle: 'Criar solicitações' });
});
router.post('/discente/criaslc', async (req, res) => {
    const { discente, matricula, titulo, causa } = req.body;
    await Solicitacao.create({ discente, matricula, titulo, causa });
    res.redirect('/discente/listarslc');
});

router.get('/discente/listarslc', async (req, res) => {
  try {
    const soli = await Solicitacao.findAll({raw: true});
    res.render('listasolicitacoes2', { soli, pageTitle: 'Lista de solicitações' });
  } catch (erro) {
    console.error('Erro ao listar solicitações:', erro);
    res.status(500).send('Erro ao carregar solicitações');
  }
});

router.get('/slcedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const slc = await Solicitacao.findByPk(id, {raw:true});

        res.render('editarsolicitacao', { slc, pageTitle: 'Editar Solicitação' });
    } catch (erro) {
        console.error('Erro ao editar solicitacao:', erro);
        res.status(500).send('Erro ao editar solicitacao');
    }
});
router.put(
    '/slcedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const discente = req.body.discente;
        const matricula = req.body.matricula;
        const titulo = req.body.titulo;
        const causa = req.body.causa;

        const slc = await Solicitacao.findByPk(id);

        slc.discente = discente;
        slc.titulo = titulo;
        slc.matricula = matricula;
        slc.causa = causa;
        await slc.save();

        res.redirect('/discente/listarslc');
    } catch (erro) {
        console.error('Erro ao editar solicitacao:', erro);
        res.status(500).send('Erro ao atualizar a solicitação!');
    }}
);

router.delete('/solitedele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const soli = await Solicitacao.findByPk(id);
    soli.destroy()
    res.redirect('/discente/listarslc')
    } catch (erro) {
      console.error('Erro ao deletar solicitacao:', erro);
      res.status(500).send('Erro ao deletar solicitacao');
  }}
);

router.get('/discente/criarduvida', async (req, res) => {
  res.render('cadastrarduvidas', { pageTitle: 'Enviar dúvidas' });
});
router.post('/discente/criarduvida', async (req, res) => {
    const { nome, duvida } = req.body;
    await Duvidas.create({ nome, duvida });
    res.redirect('/discente/listarduvidas2');
});

router.get('/discente/listarduvidas2', async (req, res) => {
  try {
    const duvidas = await Duvidas.findAll({raw: true});
    res.render('listarduvidas2', { duvidas, pageTitle: 'Minhas dúvidas' });
  } catch (erro) {
    console.error('Erro ao listar dúvidas:', erro);
    res.status(500).send('Erro ao carregar dúvidas');
  }}
);

router.get('/duvidaedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const dvd = await Duvidas.findByPk(id, {raw:true});

        res.render('editarduvida', { dvd, pageTitle: 'Edição de dúvidas' });
    } catch (erro) {
        console.error('Erro ao editar dúvida:', erro);
        res.status(500).send('Erro ao editar dúvida');
    }
});
router.put(
    '/duvidaedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const nome = req.body.nome;
        const duvida = req.body.duvida;

        const dvd = await Duvidas.findByPk(id);
        if (!dvd) return res.status(404).send('Dúvida não encontrada');

        dvd.nome = nome;
        dvd.duvida = duvida;
        await dvd.save();

        res.redirect('/discente/listarduvidas2');
    } catch (erro) {
        console.error('Erro ao editar dúvida:', erro);
        res.status(500).send('Erro ao atualizar a dúvida!');
    }}
);

router.delete('/duvidadele/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const dv = await Duvidas.findByPk(id);
    if (!dv) return res.status(404).send('Dúvida não encontrada');
    await dv.destroy();
    res.redirect('/discente/listarduvidas2');
  } catch (erro) {
    console.error('Erro ao deletar a dúvida:', erro);
    res.status(500).send('Erro ao deletar a dúvida');
  }
});

module.exports = router;