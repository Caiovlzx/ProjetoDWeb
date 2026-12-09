const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');

const Discente = require('../models/discente.models');
const Servidor = require('../models/servidor.models');

passport.use(
    new LocalStrategy(
        {
            usernameField: 'identificador',
            passwordField: 'senha'
        },
        async (identificador, senha, done) => {
            try {
                const discente = await Discente.findOne({
                    where: { matricula: identificador }
                });

                if (discente) {
                    const senhaValida = await bcrypt.compare(senha, discente.senha);
                    if (senhaValida) {
                        return done(null, { tipo: 'discente', id: discente.id });
                    }
                }

                const servidor = await Servidor.findOne({
                    where: { codigo: identificador }
                });

                if (servidor) {
                    const senhaValida = await bcrypt.compare(senha, servidor.senha);
                    if (senhaValida) {
                        return done(null, { tipo: 'servidor', id: servidor.id });
                    }
                }

                return done(null, false, {
                    message: 'Usuário, código ou senha inválidos'
                });

            } catch (error) {
                return done(error);
            }
        }
    )
);

passport.serializeUser((usuario, done) => {
    done(null, usuario);
});

passport.deserializeUser(async (usuario, done) => {
    try {
        if (usuario.tipo === 'servidor') {
            const servidor = await Servidor.findByPk(usuario.id);
            return done(null, servidor ? { tipo: 'servidor', id: servidor.id } : false);
        }

        if (usuario.tipo === 'discente') {
            const discente = await Discente.findByPk(usuario.id);
            return done(null, discente ? { tipo: 'discente', id: discente.id } : false);
        }

        done(null, false);
    } catch (error) {
        done(error);
    }
});

module.exports = passport;