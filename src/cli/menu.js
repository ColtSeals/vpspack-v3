const inquirer = require('inquirer');
const chalk = require('chalk');
const { User, initDB } = require('../config/database');
const startServer = require('../api/server');

// Inicializa o banco assim que o menu carrega
initDB();

async function mainMenu() {
    console.log(''); // Pula linha
    const answer = await inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: 'O que deseja fazer?',
            choices: [
                new inquirer.Separator('--- Gerenciamento ---'),
                { name: '👥  Listar Usuários', value: 'list_users' },
                { name: '➕  Criar Usuário', value: 'create_user' },
                // { name: '✅  Aprovar Usuários (Em breve)', value: 'approve_users' },
                new inquirer.Separator('--- Sistema ---'),
                { name: '🌐  Iniciar Painel Web & API', value: 'start_web' },
                { name: '🚪  Sair', value: 'exit' },
            ],
        },
    ]);

    handleAction(answer.action);
}

async function handleAction(action) {
    switch (action) {
        case 'create_user':
            await createUserFlow();
            break;

        case 'list_users':
            await listUsersFlow();
            break;

        case 'start_web':
            console.log(chalk.green('\n[INFO] Inicializando servidor...'));
            startServer();
            break;

        case 'exit':
            console.log(chalk.gray('Saindo...'));
            process.exit(0);
            break;

        default:
            mainMenu();
    }
}

// --- FUNÇÃO: CRIAR USUÁRIO ---
async function createUserFlow() {
    console.log(chalk.cyan('\n--- Novo Usuário ---'));

    const data = await inquirer.prompt([
        { name: 'username', message: 'Usuário (Login):' },
        { type: 'password', name: 'password', message: 'Senha:' },
        { type: 'number', name: 'limit', message: 'Limite de Conexões:', default: 1 },
        { type: 'number', name: 'days', message: 'Validade (dias):', default: 30 },
        { type: 'confirm', name: 'active', message: 'Ativar agora?', default: true }
    ]);

    // Calcula a data de expiração
    const today = new Date();
    today.setDate(today.getDate() + data.days);

    try {
        // Salva no SQLite
        const newUser = await User.create({
            username: data.username,
            password: data.password, // Nota: Depois vamos aplicar Hash aqui
            limit: data.limit,
            expiration_date: today,
            is_active: data.active
        });

        console.log(chalk.green(`\n✅ Usuário ${newUser.username} criado com sucesso!`));
        console.log(chalk.gray(`UUID: ${newUser.uuid}`));

        // TODO: Aqui chamaremos o comando do Linux (useradd) futuramente

    } catch (error) {
        console.log(chalk.red('\n❌ Erro ao criar usuário:'), error.message);
    }

    setTimeout(mainMenu, 2000);
}

// --- FUNÇÃO: LISTAR USUÁRIOS ---
async function listUsersFlow() {
    console.log(chalk.cyan('\n--- Base de Usuários ---'));

    const users = await User.findAll();

    if (users.length === 0) {
        console.log(chalk.yellow('Nenhum usuário encontrado.'));
    } else {
        // Exibe uma tabela formatada simples
        console.log(chalk.white.bold(
            `| ${'ID'.padEnd(4)} | ${'Usuario'.padEnd(15)} | ${'Limite'.padEnd(6)} | ${'Status'.padEnd(10)} |`
        ));
        console.log(chalk.gray('-'.repeat(50)));

        users.forEach((u, index) => {
            const status = u.is_active ? chalk.green('ATIVO') : chalk.red('INATIVO');
            console.log(
                `| ${index.toString().padEnd(4)} | ${u.username.padEnd(15)} | ${u.limit.toString().padEnd(6)} | ${status.padEnd(19)} |`
            );
        });
        console.log(chalk.gray('-'.repeat(50)));
    }

    // Pausa para ler antes de voltar
    await inquirer.prompt([{ name: 'voltar', message: 'Pressione Enter para voltar...', type: 'input' }]);
    mainMenu();
}

module.exports = mainMenu;