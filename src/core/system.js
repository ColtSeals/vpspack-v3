const { exec } = require('child_process');
const util = require('util');
const chalk = require('chalk');

// Transforma exec em promessa para usar await
const execPromise = util.promisify(exec);

// Detecta se estamos no Windows (Desenvolvimento) ou Linux (Produção)
const isWindows = process.platform === 'win32';

const System = {

    // 1. Criar Usuário no Linux
    async createUser(username, password) {
        if (isWindows) {
            console.log(chalk.yellow(`[WIN-SIMULATION] useradd -M -s /bin/false ${username}`));
            console.log(chalk.yellow(`[WIN-SIMULATION] echo "${username}:${password}" | chpasswd`));
            return true;
        }

        try {
            // Cria usuário sem home (-M) e sem shell (-s /bin/false) para segurança do túnel
            await execPromise(`useradd -M -s /bin/false ${username}`);
            // Define a senha
            await execPromise(`echo "${username}:${password}" | chpasswd`);
            return true;
        } catch (error) {
            console.error(chalk.red(`[LINUX-ERROR] Falha ao criar usuário: ${error.message}`));
            throw error;
        }
    },

    // 2. Mudar Senha
    async changePassword(username, newPassword) {
        if (isWindows) {
            console.log(chalk.yellow(`[WIN-SIMULATION] echo "${username}:${newPassword}" | chpasswd`));
            return true;
        }
        try {
            await execPromise(`echo "${username}:${newPassword}" | chpasswd`);
            return true;
        } catch (error) {
            throw error;
        }
    },

    // 3. Bloquear Usuário (Trava a senha)
    async lockUser(username) {
        if (isWindows) {
            console.log(chalk.yellow(`[WIN-SIMULATION] passwd -l ${username}`));
            // Também derruba conexões ativas
            console.log(chalk.yellow(`[WIN-SIMULATION] killall -u ${username}`));
            return true;
        }
        try {
            await execPromise(`passwd -l ${username}`); // Trava login
            try { await execPromise(`pkill -u ${username}`); } catch(e) {} // Derruba sessões ativas
            return true;
        } catch (error) {
            throw error;
        }
    },

    // 4. Desbloquear Usuário
    async unlockUser(username) {
        if (isWindows) {
            console.log(chalk.yellow(`[WIN-SIMULATION] passwd -u ${username}`));
            return true;
        }
        try {
            await execPromise(`passwd -u ${username}`);
            return true;
        } catch (error) {
            throw error;
        }
    },

    // 5. Deletar Usuário
    async deleteUser(username) {
        if (isWindows) {
            console.log(chalk.yellow(`[WIN-SIMULATION] userdel -f ${username}`));
            return true;
        }
        try {
            try { await execPromise(`pkill -u ${username}`); } catch(e) {}
            await execPromise(`userdel -f ${username}`);
            return true;
        } catch (error) {
            throw error;
        }
    }
};

module.exports = System;