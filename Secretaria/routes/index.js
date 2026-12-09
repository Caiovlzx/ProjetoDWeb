const express = require('express');
const router = express.Router();
const Discente = require('../models/discente.models');
const Serie = require('../models/serie.models');
const Duvidas = require('../models/duvidas.models');
const Solicitacao = require('../models/solicitacao.models');

const { discenteAutenticado } = require('../middlewares/auth');

router.use('/discente', (req, res, next) => {
  if (req.path === '/create') {
    return next();
  }

  discenteAutenticado(req, res, next);
});

router.get('/discente', (req, res) => {
  res.render('discente', { pageTitle: 'Página de Discente' });
});

router.get('/discente/criaslc', async (req, res) => {
  res.render('criarsolicitacoes', { pageTitle: 'Criar solicitações' });
});
router.post('/discente/criaslc', async (req, res) => {
  try {
    const discente = await Discente.findByPk(req.user.id);
    if (!discente) return res.status(401).send('Sessão de discente inválida');

    const { titulo, causa } = req.body;
    await Solicitacao.create({
      discente: discente.nome,
      matricula: discente.matricula,
      discenteId: discente.id,
      titulo,
      causa
    });
    res.redirect('/discente/listarslc');
  } catch (erro) {
    console.error('Erro ao criar solicitação:', erro);
    res.status(500).send('Erro ao criar solicitação');
  }
});

router.get('/discente/listarslc', async (req, res) => {
  try {
    const soli = await Solicitacao.findAll({
      where: { discenteId: req.user.id },
      raw: true
    });
    res.render('listasolicitacoes2', { soli, pageTitle: 'Lista de solicitações' });
  } catch (erro) {
    console.error('Erro ao listar solicitações:', erro);
    res.status(500).send('Erro ao carregar solicitações');
  }
});

router.get('/slcedit/:id', discenteAutenticado, async (req, res) =>{
      try {
        const id = req.params.id;
        const slc = await Solicitacao.findOne({
          where: { id, discenteId: req.user.id },
          raw: true
        });
        if (!slc) return res.status(404).send('Solicitação não encontrada');

        res.render('editarsolicitacao', { slc, pageTitle: 'Editar Solicitação' });
    } catch (erro) {
        console.error('Erro ao editar solicitacao:', erro);
        res.status(500).send('Erro ao editar solicitacao');
    }
});
router.put(
    '/slcedit/:id', discenteAutenticado, async(req, res) => {
      try {
        const id = req.params.id;
        const titulo = req.body.titulo;
        const causa = req.body.causa;

        const slc = await Solicitacao.findOne({
          where: { id, discenteId: req.user.id }
        });
        if (!slc) return res.status(404).send('Solicitação não encontrada');

        slc.titulo = titulo;
        slc.causa = causa;
        await slc.save();

        res.redirect('/discente/listarslc');
    } catch (erro) {
        console.error('Erro ao editar solicitacao:', erro);
        res.status(500).send('Erro ao atualizar a solicitação!');
    }}
);

router.delete('/solitedele/:id', discenteAutenticado, async(req,res) =>{
  try {
    const id = req.params.id;
    const soli = await Solicitacao.findOne({
      where: { id, discenteId: req.user.id }
    });
    if (!soli) return res.status(404).send('Solicitação não encontrada');
    await soli.destroy();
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
  try {
    const discente = await Discente.findByPk(req.user.id);
    if (!discente) return res.status(401).send('Sessão de discente inválida');

    const { duvida } = req.body;
    await Duvidas.create({
      nome: discente.nome,
      duvida,
      discenteId: discente.id
    });
    res.redirect('/discente/listarduvidas2');
  } catch (erro) {
    console.error('Erro ao criar dúvida:', erro);
    res.status(500).send('Erro ao criar dúvida');
  }
});

router.get('/discente/listarduvidas2', async (req, res) => {
  try {
    const duvidas = await Duvidas.findAll({
      where: { discenteId: req.user.id },
      raw: true
    });
    res.render('listarduvidas2', { duvidas, pageTitle: 'Minhas dúvidas' });
  } catch (erro) {
    console.error('Erro ao listar dúvidas:', erro);
    res.status(500).send('Erro ao carregar dúvidas');
  }}
);

router.get('/duvidaedit/:id', discenteAutenticado, async (req, res) =>{
      try {
        const id = req.params.id;
        const dvd = await Duvidas.findOne({
          where: { id, discenteId: req.user.id },
          raw: true
        });
        if (!dvd) return res.status(404).send('Dúvida não encontrada');

        res.render('editarduvida', { dvd, pageTitle: 'Edição de dúvidas' });
    } catch (erro) {
        console.error('Erro ao editar dúvida:', erro);
        res.status(500).send('Erro ao editar dúvida');
    }
});
router.put(
    '/duvidaedit/:id', discenteAutenticado, async(req, res) => {
      try {
        const id = req.params.id;
        const duvida = req.body.duvida;

        const dvd = await Duvidas.findOne({
          where: { id, discenteId: req.user.id }
        });
        if (!dvd) return res.status(404).send('Dúvida não encontrada');

        dvd.duvida = duvida;
        await dvd.save();

        res.redirect('/discente/listarduvidas2');
    } catch (erro) {
        console.error('Erro ao editar dúvida:', erro);
        res.status(500).send('Erro ao atualizar a dúvida!');
    }}
);

router.delete('/duvidadele/:id', discenteAutenticado, async (req, res) => {
  try {
    const id = req.params.id;
    const dv = await Duvidas.findOne({
      where: { id, discenteId: req.user.id }
    });
    if (!dv) return res.status(404).send('Dúvida não encontrada');
    await dv.destroy();
    res.redirect('/discente/listarduvidas2');
  } catch (erro) {
    console.error('Erro ao deletar a dúvida:', erro);
    res.status(500).send('Erro ao deletar a dúvida');
  }
});

module.exports = router;