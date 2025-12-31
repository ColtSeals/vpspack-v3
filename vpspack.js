#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const figlet = require('figlet');

// Importa os módulos internos
const startMenu = require('./src/cli/menu');
const startServer = require('./src/api/server');

// Limpa o terminal
console.clear();

// Função para exibir o Banner Estiloso
function showBanner() {
    console.log(
        chalk.cyan(
            figlet.textSync('VPSPACK V3', { horizontalLayout: 'full' })
        )
    );
    console.log(chalk.yellow('  >> Gerenciador de Acesso Corporativo & Intranet Tunnel <<\n'));
}

// Lógica de Inicialização
const args = process.argv.slice(2);

// Se passar o argumento "--server", inicia a API (usado pelo PM2)
if (args.includes('--server')) {
    console.log(chalk.green('[SISTEMA] Iniciando modo SERVIDOR/API...'));
    startServer();
}
// Caso contrário, abre o Menu Interativo (CLI)
else {
    showBanner();
    startMenu();
}