import type { Collection, Interaction } from 'discord.js';
import type { Command } from '../types';

export async function onInteractionCreate(
  interaction: Interaction,
  commands: Collection<string, Command>,
) {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) {
    console.warn(`[Bot] 未登録コマンド: ${interaction.commandName}`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[Bot] コマンドエラー (${interaction.commandName}):`, err);
    const msg = { content: 'コマンドの実行中にエラーが発生しました。', ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(msg).catch(() => undefined);
    } else {
      await interaction.reply(msg).catch(() => undefined);
    }
  }
}
