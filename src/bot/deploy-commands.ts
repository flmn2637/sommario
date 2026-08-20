import { REST, Routes } from 'discord.js';
import { config } from '../config';
import { commandList } from './command-handler';

const rest = new REST().setToken(config.discord.token);

async function deploy() {
  const body = commandList.map((cmd) => cmd.data.toJSON());
  const { clientId, guildId } = config.discord;

  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body });
    console.log(`✅ ${body.length}個のコマンドをギルド ${guildId} に登録しました`);
  } else {
    await rest.put(Routes.applicationCommands(clientId), { body });
    console.log(`✅ ${body.length}個のコマンドをグローバルに登録しました (反映まで最大1時間)`);
  }

  for (const cmd of body) {
    console.log(`  - /${cmd.name}`);
  }
}

deploy().catch((err) => {
  console.error('コマンド登録エラー:', err);
  process.exit(1);
});
