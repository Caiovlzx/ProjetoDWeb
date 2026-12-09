require('dotenv').config();

const express = require('express');
const exphbs = require('express-handlebars');
const sequelize = require('./config/bd');
const app = express();
const { Op } = require('sequelize');
const bcrypt = require('bcrypt');
const Discente = require('./models/discente.models');
const Solicitacao = require('./models/solicitacao.models');
const Duvidas = require('./models/duvidas.models');
const Servidor = require('./models/servidor.models');
const Serie = require('./models/serie.models');
const Area = require('./models/area.models');
const CarteiraEstudantil = require('./models/carteiraestudantil.models');

require('./models/relacionamentos.models');

const methodOverride = require('method-override');
const session = require('express-session');
const sessionStore = require('./config/bdSessao');
const passport = require('./config/passport');
const { servidorAutenticado } = require('./middlewares/auth');

app.use(express.static('public'));
app.use(methodOverride('_method'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.engine('handlebars', exphbs.engine({
    defaultLayout: 'main',
    helpers: {
        eq: function (v1, v2) {
            return v1 == v2;
        },
        if_eq: function (a, b, opts) {
            return String(a).toLowerCase() === String(b).toLowerCase()
                ? opts.fn(this)
                : opts.inverse(this);
        }
    }
}));
app.set('view engine', 'handlebars');

app.use(session({
    name: 'sid',
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24,
        sameSite: 'lax'
    }
}));

app.use(passport.initialize());
app.use(passport.session());


app.use((req, res, next) => {
    res.locals.usuario = req.user || null;
    next();
});

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/index'));

app.use([
  '/secretaria',
  '/listardiscentes',
  '/discente/create',
  '/discenteedit',
  '/discentedele',
  '/servidor',
  '/listarservidor',
  '/servidoredit',
  '/servidordele',
  '/serie',
  '/listarserie',
  '/serieedit',
  '/seriedele',
  '/area',
  '/listararea',
  '/areaedit',
  '/areadele',
  '/cartest',
  '/listarcartest',
  '/cartestedit',
  '/cartestdele'
], servidorAutenticado);

app.get('/', (req, res) => {
  res.render('home', { pageTitle: 'Sistema de controle de atendimento na secretaria' });
});

app.get('/secretaria', (req, res) => {
  res.render('secretaria', { pageTitle: 'Página da Secretaria' });
});

// CRUD Discentes
app.get('/discente/create', async (req, res) => {
  res.render('cadastrardiscente', { pageTitle: 'Cadastrar Discente' });
});
app.post('/discente/create', async (req, res) => {
   try{
    const { nome, idade, email, matricula, curso, senha } = req.body;
    const senhaHash = await bcrypt.hash(senha, 10);
    await Discente.create({ nome, idade, email, matricula, curso, senha: senhaHash });
    res.redirect('/listardiscentes');
   } catch (erro) {
    console.error('Erro ao criar Discente:', erro);
    res.status(500).send('Erro ao criar Discente');
   }
});

app.get('/listardiscentes', async (req, res) => {
  try {
    const discente = await Discente.findAll({raw: true});
    res.render('listardiscentes', { discente, pageTitle: 'Lista de discentes cadastrados' });
  } catch (erro) {
    console.error('Erro ao listar Discentes:', erro);
    res.status(500).send('Erro ao carregar Discentes');
  }
});

app.get(
    '/discenteedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const discente = await Discente.findByPk(id, {raw:true});

        res.render('editardiscente', { discente, pageTitle: 'Editar Discente' });
    } catch (erro) {
        console.error('Erro ao atualizar Discente:', erro);
        res.status(500).send('Erro ao atualizar Discente');
    }
});
app.put(
    '/discenteedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const nome = req.body.nome;
        const idade = req.body.idade;
        const matricula = req.body.matricula;
        const email = req.body.email;
        const curso = req.body.curso;
        const senha = req.body.senha;

        const discente = await Discente.findByPk(id);

        discente.nome = nome;
        discente.idade = idade;
        discente.matricula = matricula;
        discente.email = email;
        discente.curso = curso;
        if (senha) {
          discente.senha = await bcrypt.hash(senha, 10);
        }
        await discente.save();

        res.redirect('/listardiscentes');
    } catch (erro) {
        console.error('Erro ao atualizar Discente:', erro);
        res.status(500).send('Erro ao atualizar Discente');
    }}
);

app.delete('/discentedele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const discente = await Discente.findByPk(id);
    if (!discente) return res.status(404).send('Discente não encontrado');
    await discente.destroy();
    res.redirect('/listardiscentes')
    } catch (erro) {
      console.error('Erro ao deletar Discente:', erro);
      res.status(500).send('Erro ao deletar Discente');
  }}
);



//CRUD Solicitações
app.get('/secretaria/listarslc', async (req, res) => {
  try {
    const soli = await Solicitacao.findAll({where: {resolvido: false}, raw: true});
    res.render('listasolicitacoes', { soli, pageTitle: 'Lista de solicitações pendentes' });
  } catch (erro) {
    console.error('Erro ao listar solicitações:', erro);
    res.status(500).send('Erro ao carregar solicitações');
  }
});
app.put('/solicitacao/approve/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const slc = await Solicitacao.findByPk(id);
    if (!slc) return res.status(404).send('Solicitação não encontrada');
    slc.resolvido = true;
    slc.status = 'Aprovada';
    await slc.save();
    res.redirect('/secretaria/listarslc');
  } catch (erro) {
    console.error('Erro ao aprovar solicitação:', erro);
    res.status(500).send('Erro ao aprovar solicitação');
  }
});

app.put('/solicitacao/reject/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const slc = await Solicitacao.findByPk(id);
    if (!slc) return res.status(404).send('Solicitação não encontrada');
    slc.resolvido = true;
    slc.status = 'Rejeitada';
    await slc.save();
    res.redirect('/secretaria/listarslc');
  } catch (erro) {
    console.error('Erro ao rejeitar solicitação:', erro);
    res.status(500).send('Erro ao rejeitar solicitação');
  }
});
//CRUD Dúvidas
app.get('/secretaria/listarduvidas', async (req, res) => {
  try {
    const duvidas = await Duvidas.findAll({
      where: {
        status: {
          [Op.in]: ['pendente', 'Pendente']
        }
      },
      raw: true
    });
    res.render('listarduvidas', { duvidas, pageTitle: 'Lista de dúvidas pendentes' });
  } catch (erro) {
    console.error('Erro ao listar dúvidas:', erro);
    res.status(500).send('Erro ao carregar dúvidas');
  }
});

app.get('/secretaria/reponderduvidas/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const rsp = await Duvidas.findByPk(id, { raw: true });

    res.render('respostaduvida', { rsp, pageTitle: 'Responder dúvida' });
  } catch (erro) {
    console.error('Erro ao editar dúvida:', erro);
    res.status(500).send('Erro ao editar dúvida');
  }
});
app.put('/secretaria/reponderduvidas/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const resposta = req.body.resposta;
    const status = req.body.status;

    const rsp = await Duvidas.findByPk(id);
    if (!rsp) return res.status(404).send('Dúvida não encontrada');

    rsp.resposta = resposta;
    rsp.status = status;
    await rsp.save();

    res.redirect('/secretaria/listarduvidas');
  } catch (erro) {
    console.error('Erro ao enviar resposta:', erro);
    res.status(500).send('Erro ao enviar resposta!');
  }
});

// CRUD Servidor
app.get('/servidor/create', async (req, res) => {
  res.render('cadastrarservidor', { pageTitle: 'Cadastrar Servidor' });
});
app.post('/servidor/create', async (req, res) => {
   try{
    const { nome, idade, email, codigo, senha } = req.body;
    const senhaHash = await bcrypt.hash(senha, 10);
    await Servidor.create({ nome, idade, email, codigo, senha: senhaHash });
    res.redirect('/listarservidor');
   } catch (erro) {
    console.error('Erro ao criar Servidor:', erro);
    res.status(500).send('Erro ao criar Servidor');
   }
});

app.get('/listarservidor', async (req, res) => {
  try {
    const servidor = await Servidor.findAll({raw: true});
    res.render('listarservidor', { servidor, pageTitle: 'Lista de servidor cadastrados' });
  } catch (erro) {
    console.error('Erro ao listar Servidor:', erro);
    res.status(500).send('Erro ao carregar Servidor');
  }
});

app.get(
    '/servidoredit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const servidor = await Servidor.findByPk(id, {raw:true});

        res.render('editarservidor', { servidor, pageTitle: 'Editar Servidor' });
    } catch (erro) {
        console.error('Erro ao atualizar Servidor:', erro);
        res.status(500).send('Erro ao atualizar Servidor');
    }
});
app.put(
    '/servidoredit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const nome = req.body.nome;
        const idade = req.body.idade;
        const codigo = req.body.codigo;
        const email = req.body.email;
        const senha = req.body.senha;

        const servidor = await Servidor.findByPk(id);

        servidor.nome = nome;
        servidor.idade = idade;
        servidor.codigo = codigo;
        servidor.email = email;
        if (senha) {
          servidor.senha = await bcrypt.hash(senha, 10);
        }
        await servidor.save();

        res.redirect('/listarservidor');
    } catch (erro) {
        console.error('Erro ao atualizar Servidor:', erro);
        res.status(500).send('Erro ao atualizar Servidor');
    }}
);

app.delete('/servidordele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const servidor = await Servidor.findByPk(id);
    if (!servidor) return res.status(404).send('Servidor não encontrado');
    await servidor.destroy();
    res.redirect('/listarservidor')
    } catch (erro) {
      console.error('Erro ao deletar Servidor:', erro);
      res.status(500).send('Erro ao deletar Servidor');
  }}
);


// CRUD Serie
app.get('/serie/create', async (req, res) => {
  res.render('cadastrarserie', { pageTitle: 'Cadastrar serie' });
});
app.post('/serie/create', async (req, res) => {
   try{
    const { ano, turma } = req.body;
    await Serie.create({ ano, turma});
    res.redirect('/listarserie');
   } catch (erro) {
    console.error('Erro ao criar Serie:', erro);
    res.status(500).send('Erro ao criar Serie');
   }
});

app.get('/listarserie', async (req, res) => {
  try {
    const series = await Serie.findAll({raw: true});
    res.render('listarserie', { serie: series, pageTitle: 'Lista de series cadastradas' });
  } catch (erro) {
    console.error('Erro ao listar Serie:', erro);
    res.status(500).send('Erro ao carregar Serie');
  }
});

app.get(
    '/serieedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const serie = await Serie.findByPk(id, {raw:true});

        res.render('editarserie', { serie, pageTitle: 'Editar Servidor' });
    } catch (erro) {
        console.error('Erro ao atualizar Serie:', erro);
        res.status(500).send('Erro ao atualizar Serie');
    }
});
app.put(
    '/serieedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const ano = req.body.ano;
        const turma = req.body.turma;


        const serie = await Serie.findByPk(id);

        serie.ano = ano;
        serie.turma = turma;

        await serie.save();

        res.redirect('/listarserie');
    } catch (erro) {
        console.error('Erro ao atualizar Serie:', erro);
        res.status(500).send('Erro ao atualizar Serie');
    }}
);

app.delete('/seriedele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const serie = await Serie.findByPk(id);
    if (!serie) return res.status(404).send('Série não encontrada');
    await serie.destroy();
    res.redirect('/listarserie')
    } catch (erro) {
      console.error('Erro ao deletar Serie:', erro);
      res.status(500).send('Erro ao deletar Serie');
  }}
);


// CRUD Area, Responsavel: Caio
app.get('/area/create', async (req, res) => {
  res.render('cadastrararea', { pageTitle: 'Cadastrar area' });
});
app.post('/area/create', async (req, res) => {
   try{
    const { nome } = req.body;
    await Area.create({ nome });
    res.redirect('/listararea');
   } catch (erro) {
    console.error('Erro ao criar Area:', erro);
    res.status(500).send('Erro ao criar Area');
   }
});

app.get('/listararea', async (req, res) => {
  try {
    const areas = await Area.findAll({raw: true});
    res.render('listararea', { area: areas, pageTitle: 'Lista de areas cadastradas' });
  } catch (erro) {
    console.error('Erro ao listar Area:', erro);
    res.status(500).send('Erro ao carregar Area');
  }
});

app.get(
    '/areaedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const area = await Area.findByPk(id, {raw:true});

        res.render('editararea', { area, pageTitle: 'Editar Area' });
    } catch (erro) {
        console.error('Erro ao atualizar Area:', erro);
        res.status(500).send('Erro ao atualizar Area');
    }
});
app.put(
    '/areaedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const nome = req.body.nome;


        const area = await Area.findByPk(id);

        area.nome = nome;

        await area.save();

        res.redirect('/listararea');
    } catch (erro) {
        console.error('Erro ao atualizar Area:', erro);
        res.status(500).send('Erro ao atualizar Area');
    }}
);

app.delete('/areadele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const area = await Area.findByPk(id);
    if (!area) return res.status(404).send('Área não encontrada');
    await area.destroy();
    res.redirect('/listararea')
    } catch (erro) {
      console.error('Erro ao deletar Area:', erro);
      res.status(500).send('Erro ao deletar Area');
  }}
);

// CRUD carteiraEstudantil
app.get('/cartest/create', async (req, res) => {
  try {
    const discentes = await Discente.findAll({ attributes: ['id', 'nome', 'matricula'], raw: true });
    res.render('cadastrarcartest', { discentes, pageTitle: 'Cadastrar carteira estudantil' });
  } catch (erro) {
    console.error('Erro ao carregar discentes para carteira:', erro);
    res.status(500).send('Erro ao carregar discentes');
  }
});
app.post('/cartest/create', async (req, res) => {
   try{
    const { numeroDeSerie, anoDeEmissao, discenteId } = req.body;
    await CarteiraEstudantil.create({ numeroDeSerie, anoDeEmissao, discenteId });
    res.redirect('/secretaria');
   } catch (erro) {
    console.error('Erro ao criar carteira estudantil:', erro);
    res.status(500).send('Erro ao criar carteira estudantil');
   }
});

app.get('/listarcartest', async (req, res) => {
  try {
    const carteiras = await CarteiraEstudantil.findAll({raw: true});
    res.render('listarcartest', { carteira: carteiras, pageTitle: 'Lista de carteiras estudantis cadastradas' });
  } catch (erro) {
    console.error('Erro ao listar carteira estudantil:', erro);
    res.status(500).send('Erro ao carregar carteira estudantil');
  }
});

app.get(
    '/cartestedit/:id', async (req, res) =>{
      try {
        const id = req.params.id;
        const carteira = await CarteiraEstudantil.findByPk(id, {raw:true});
        if (!carteira) return res.status(404).send('Carteira estudantil não encontrada');
        const discentes = await Discente.findAll({ attributes: ['id', 'nome', 'matricula'], raw: true });

        res.render('editarcartest', { carteira, discentes, pageTitle: 'Editar carteira estudantil' });
    } catch (erro) {
        console.error('Erro ao atualizar carteira estudantil:', erro);
        res.status(500).send('Erro ao atualizar carteira estudantil');
    }
});
app.put(
    '/cartestedit/:id', async(req, res) => {
      try {
        const id = req.params.id;
        const numeroDeSerie = req.body.numeroDeSerie;
        const anoDeEmissao = req.body.anoDeEmissao;
        const discenteId = req.body.discenteId;

        const carteira = await CarteiraEstudantil.findByPk(id);
        if (!carteira) return res.status(404).send('Carteira estudantil não encontrada');

        carteira.numeroDeSerie = numeroDeSerie;
        carteira.anoDeEmissao = anoDeEmissao;
        carteira.discenteId = discenteId;

        await carteira.save();

        res.redirect('/listarcartest');
    } catch (erro) {
        console.error('Erro ao atualizar carteira estudantil:', erro);
        res.status(500).send('Erro ao atualizar carteira estudantil');
    }}
);

app.delete('/cartestdele/:id', async(req,res) =>{
  try {
    const id = req.params.id;
    const carteiraestudantil = await CarteiraEstudantil.findByPk(id);
    if (!carteiraestudantil) return res.status(404).send('Carteira estudantil não encontrada');
    await carteiraestudantil.destroy();
    res.redirect('/secretaria')
    } catch (erro) {
      console.error('Erro ao deletar carteira estudantil:', erro);
      res.status(500).send('Erro ao deletar carteira estudantil');
  }}
);

async function conectarBD() {
  try {
    await sequelize.sync();
    console.log('Conexão com o banco de dados estabelecida com sucesso!');
  } catch (erro) {
    console.error('Erro ao conectar:', erro);
  }
};

conectarBD();

app.listen(
    3000,
    () => console.log('Servidor em execução')
);
