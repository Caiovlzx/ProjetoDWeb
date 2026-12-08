const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');

const Discente = require('../models/discente.models');

passport.use(
    new LocalStrategy(
        {
            usernameField: 'matricula',
            passwordField: 'senha'
        },
        async (matricula, senha, done) => {
            try {
                const discente = await Discente.findOne({
                    where: { matricula }
                });

                if (!discente) {
                    return done(null, false, {
                        message: 'Usuário não encontrado'
                    });
                }

                const senhaValida = await bcrypt.compare(
                    senha,
                    discente.senha
                );

                if (!senhaValida) {
                    return done(null, false, {
                        message: 'Senha incorreta'
                    });
                }

                return done(null, discente);

            } catch (error) {
                return done(error);
            }
        }
    )
);

passport.serializeUser((discente, done) => {
    done(null, discente.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const discente = await Discente.findByPk(id);
        done(null, discente || false);
    } catch (error) {
        done(error);
    }
});

module.exports = passport;