import { Events } from 'discord.js';
import { config } from './config';
import { createClient } from './bot/client';
import { loadCommands } from './bot/command-handler';
import { onReady } from './bot/events/ready';
import { onInteractionCreate } from './bot/events/interactionCreate';

async function main() {
  const client = createClient();
  const commands = loadCommands();

  client.once(Events.ClientReady, (readyClient) => {
    onReady(readyClient);
  });

  client.on(Events.InteractionCreate, (interaction) => {
    void onInteractionCreate(interaction, commands);
  });

  const shutdown = (signal: string) => {
    console.log(`\n[Bot] ${signal} を受信、シャットダウン中...`);
    client.destroy();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  await client.login(config.discord.token);
}

main().catch((err) => {
  console.error('[Bot] 起動エラー:', err);
  process.exit(1);
});
