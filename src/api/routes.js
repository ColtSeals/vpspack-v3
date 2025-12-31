const express = require('express');
const router = express.Router();
const { User } = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const System = require('../core/system'); // <--- ADICIONE ISSO

// ROTA 1: Criar Usuário (Vem do seu site externo/bot)
// POST /api/v1/users/create
router.post('/users/create', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username e Password são obrigatórios' });
        }

        // Cria no banco como INATIVO (Regra de segurança)
// Cria no Linux primeiro (Se falhar, nem salva no banco)
        await System.createUser(username, password);

// Bloqueia imediatamente (pois nasce Inativo/Pendente)
        await System.lockUser(username);

        const newUser = await User.create({
            username: username,
            password: password,
            limit: 1,
            days: 0,
            is_active: false
        });

        res.status(201).json({
            status: 'success',
            message: 'Usuário criado. Aguardando aprovação no painel.',
            uuid: newUser.uuid
        });

    } catch (error) {
        // Se for erro de duplicidade (usuário já existe)
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ error: 'Usuário já existe' });
        }
        res.status(500).json({ error: error.message });
    }
});

// ROTA 2: Consultar Status (Para o app do cliente saber se liberou)
// GET /api/v1/users/status/:username
router.get('/users/status/:username', async (req, res) => {
    try {
        const user = await User.findOne({ where: { username: req.params.username } });

        if (!user) return res.status(404).json({ error: 'Não encontrado' });

        res.json({
            username: user.username,
            active: user.is_active,
            expiration: user.expiration_date
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ROTA 3: Atualizar Usuário
router.post('/users/update/:uuid', async (req, res) => {
    try {
        const { uuid } = req.params;
        const { limit, days, is_active } = req.body;

        const user = await User.findByPk(uuid);
        if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

        // Lógica de Ativação/Bloqueio no Sistema Linux
        const newActiveStatus = (is_active === 'true' || is_active === true);

        // Se o status mudou, aplica no Linux
        if (user.is_active !== newActiveStatus) {
            if (newActiveStatus) {
                await System.unlockUser(user.username); // Libera no Linux
            } else {
                await System.lockUser(user.username);   // Bloqueia e Derruba no Linux
            }
        }

        // Atualiza campos no Banco
        if (limit) user.limit = parseInt(limit);
        user.is_active = newActiveStatus;

        if (days) {
            const today = new Date();
            today.setDate(today.getDate() + parseInt(days));
            user.expiration_date = today;
        }

        await user.save();
        res.json({ status: 'success', message: 'Sistema atualizado!' });

    } catch (error) {
        console.error(error); // Loga erro no terminal
        res.status(500).json({ error: 'Erro interno ao aplicar mudanças no Linux' });
    }
});

// ROTA 4: Pegar dados de um único usuário (Para preencher o Modal de Edição)
router.get('/users/:uuid', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.uuid);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;