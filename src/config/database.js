const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
const chalk = require('chalk');

// Caminho para o arquivo do banco de dados
const dbPath = path.join(__dirname, '../../database/vpspack.sqlite');

// Inicializa o SQLite
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false // Desativa logs de SQL no terminal para não poluir o menu
});

// Define o Modelo de Usuário (A estrutura da tabela)
const User = sequelize.define('User', {
    uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4, // Gera ID único automaticamente
        primaryKey: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    limit: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    expiration_date: {
        type: DataTypes.DATEONLY, // Apenas Data (AAAA-MM-DD)
        allowNull: true
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: false // Por padrão, nasce inativo (regra da API)
    },
    auth_token: {
        type: DataTypes.STRING,
        allowNull: true
    }
});

// Função para Sincronizar (Criar a tabela se não existir)
async function initDB() {
    try {
        await sequelize.sync(); // Cria o arquivo .sqlite se não existir
        // console.log(chalk.gray('[DB] Banco de dados sincronizado.'));
    } catch (error) {
        console.error(chalk.red('[DB] Erro ao conectar banco:'), error);
    }
}

module.exports = { sequelize, User, initDB };