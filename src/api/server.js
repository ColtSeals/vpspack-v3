const express = require('express');
const session = require('express-session'); // <--- NOVO
const path = require('path');
const chalk = require('chalk');
const { User } = require('../config/database');
const apiRoutes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurações
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- CONFIGURAÇÃO DE SEGURANÇA (SESSÃO) ---
app.use(session({
    secret: 'vpspack_secret_key_change_me', // Chave secreta para assinar o cookie
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Em produção com HTTPS, mude para true
}));

// Middleware: O Porteiro (Verifica se está logado)
function checkAuth(req, res, next) {
    if (req.session.loggedin) {
        next(); // Pode passar
    } else {
        res.redirect('/login'); // Cai fora
    }
}

// Configura Views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../dashboard/views'));
app.use(express.static(path.join(__dirname, '../dashboard/public')));

// --- ROTAS ---

// Rota de Login (Pública)
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Processar Login
app.post('/auth', (req, res) => {
    const { username, password } = req.body;

    // TODO: Usar Hash e Banco para o Admin também
    if(username === 'admin' && password === 'admin') {
        req.session.loggedin = true; // <--- GRAVA A SESSÃO
        req.session.username = username;
        res.redirect('/');
    } else {
        res.render('login', { error: 'Acesso negado' });
    }
});

// Rota de Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// --- ÁREA PROTEGIDA (Onde aplicamos o checkAuth) ---

// 1. Dashboard (Agora protegida)
app.get('/', checkAuth, async (req, res) => {
    try {
        const users = await User.findAll();
        const pendingCount = users.filter(u => !u.is_active).length;

        res.render('index', {
            users: users,
            online_count: 0,
            pending_count: pendingCount
        });
    } catch (error) {
        res.send("Erro: " + error.message);
    }
});

// 2. API Interna (Agora protegida para evitar edição sem login)
// Nota: Para o Curl externo funcionar, teríamos que criar uma exceção ou usar Token.
// Por enquanto, vamos proteger tudo que vem do navegador.
app.use('/api/v1', checkAuth, apiRoutes);

// --- START ---
function start() {
    app.listen(PORT, () => {
        console.log(chalk.bgBlue.white(` WEB `) + chalk.cyan(` Painel Protegido: http://localhost:${PORT}`));
    });
}

module.exports = start;