import type { Client } from 'discord.js';

export function onReady(client: Client<true>) {
  console.log(`[Bot] ${client.user.tag} として起動しました`);
  console.log(`[Bot] ${client.guilds.cache.size} サーバーに参加中`);
}
