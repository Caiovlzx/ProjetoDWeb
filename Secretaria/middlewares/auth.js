function autenticado(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    res.redirect('/login');
}

function naoAutenticado(req, res, next) {
    if (req.isAuthenticated()) {
        if (req.user.tipo === 'servidor') {
            return res.redirect('/secretaria');
        }
        return res.redirect('/discente');
    }

    next();
}

function discenteAutenticado(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }

    if (req.user.tipo !== 'discente') {
        return res.redirect('/secretaria');
    }

    next();
}

function servidorAutenticado(req, res, next) {
    if (!req.isAuthenticated()) {
        return res.redirect('/login');
    }

    if (req.user.tipo !== 'servidor') {
        return res.redirect('/discente');
    }

    next();
}

module.exports = {
    autenticado,
    naoAutenticado,
    discenteAutenticado,
    servidorAutenticado
};