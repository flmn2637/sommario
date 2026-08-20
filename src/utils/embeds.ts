import { EmbedBuilder } from 'discord.js';

export function errorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(0xe74c3c)
    .setDescription(`❌ ${message}`);
}

export function infoEmbed(title: string, description?: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(0x3498db)
    .setTitle(title)
    .setDescription(description ?? null);
}
