import { SlashCommandBuilder } from 'discord.js';
import type { ChatInputCommandInteraction, TextBasedChannel } from 'discord.js';
import Anthropic from '@anthropic-ai/sdk';
import type { Command } from '../types';
import { config } from '../../config';
import { fetchChannelTranscript } from '../../discord/fetchTranscript';
import { summarizeTranscript } from '../../claude/summarize';
import { errorEmbed, infoEmbed } from '../../utils/embeds';

export const summarize: Command = {
  data: new SlashCommandBuilder()
    .setName('要約')
    .setDescription('このチャンネルの会話をClaudeで要約します')
    .addIntegerOption((opt) =>
      opt
        .setName('件数')
        .setDescription(`要約対象にする最大メッセージ数（省略時は${config.summarizer.maxMessages}件）`)
        .setMinValue(1)
        .setMaxValue(config.summarizer.hardCapMessages),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.channel || !interaction.channel.isTextBased()) {
      await interaction.reply({
        embeds: [errorEmbed('テキストチャンネルでのみ使用できます。')],
        ephemeral: true,
      });
      return;
    }

    const requested = interaction.options.getInteger('件数');
    const maxMessages = Math.min(
      requested ?? config.summarizer.maxMessages,
      config.summarizer.hardCapMessages,
    );

    await interaction.deferReply();

    try {
      const channel = interaction.channel as TextBasedChannel;
      const transcript = await fetchChannelTranscript(channel, maxMessages);

      if (transcript.lines.length === 0) {
        await interaction.editReply({
          embeds: [infoEmbed('要約', '要約できるメッセージが見つかりませんでした。')],
        });
        return;
      }

      const summary = await summarizeTranscript(transcript.lines);
      const rangeLabel = formatRange(transcript.oldest, transcript.newest);

      await interaction.editReply({
        embeds: [
          infoEmbed(
            `📋 チャンネル要約（${transcript.lines.length}件${rangeLabel ? ` / ${rangeLabel}` : ''}）`,
            summary.slice(0, 4096),
          ),
        ],
      });
    } catch (err) {
      console.error('[Bot] 要約エラー:', err);
      await interaction.editReply({ embeds: [errorEmbed(describeError(err))] });
    }
  },
};

function formatRange(oldest?: Date, newest?: Date): string {
  if (!oldest || !newest) return '';
  const fmt = (d: Date) =>
    d.toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `${fmt(oldest)} 〜 ${fmt(newest)}`;
}

function describeError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return 'Claude APIの認証に失敗しました。';
  if (err instanceof Anthropic.RateLimitError) return 'Claude APIのレート制限に達しました。しばらくしてから再試行してください。';
  if (err instanceof Anthropic.APIError) return `Claude APIエラー: ${err.message}`;
  return '要約中に予期しないエラーが発生しました。';
}
