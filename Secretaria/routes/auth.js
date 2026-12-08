const express = require('express');
const router = express.Router();

const passport = require('../config/passport');
const { naoAutenticado } = require('../middlewares/auth');

router.get('/login', naoAutenticado, (req, res) => {
    res.render('logindiscente', { pageTitle: 'Login' });
});

router.post('/login', (req, res, next) => {
    passport.authenticate(
        'local',
        (erro, discente) => {
            if (erro) {
                return next(erro);
            }

            if (!discente) {
                return res.render('logindiscente', {
                    erro: 'Matrícula ou senha inválidos'
                });
            }

            req.login(discente, (erro) => {
                if (erro) {
                    return next(erro);
                }

                return res.redirect('/discente');
            });
        }
    )(req, res, next);
});

router.post('/logout', (req, res, next) => {
    req.logout((erro) => {
        if (erro) {
            return next(erro);
        }

        req.session.destroy((erro) => {
            if (erro) {
                return next(erro);
            }

            res.clearCookie('sid');
            res.redirect('/login');
        });
    });
});

module.exports = router;