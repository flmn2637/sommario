import type { Message, TextBasedChannel } from 'discord.js';

export interface TranscriptResult {
  lines: string[];
  oldest?: Date;
  newest?: Date;
}

// チャンネル（スレッド含む）の直近メッセージを新しい順に取得し、時系列に整形する
export async function fetchChannelTranscript(
  channel: TextBasedChannel,
  maxMessages: number,
): Promise<TranscriptResult> {
  const collected: Message[] = [];
  let before: string | undefined;

  while (collected.length < maxMessages) {
    const batchSize = Math.min(100, maxMessages - collected.length);
    const batch = await channel.messages.fetch({ limit: batchSize, before });
    if (batch.size === 0) break;

    collected.push(...batch.values());
    before = batch.last()?.id;

    if (batch.size < batchSize) break;
  }

  const chronological = collected.filter((m) => !m.author.bot).reverse();

  const lines = chronological
    .map((m) => formatLine(m))
    .filter((line): line is string => line !== null);

  return {
    lines,
    oldest: chronological[0]?.createdAt,
    newest: chronological[chronological.length - 1]?.createdAt,
  };
}

function formatLine(message: Message): string | null {
  let content = message.content.trim();
  if (!content && message.attachments.size > 0) {
    content = `[添付ファイル: ${message.attachments.size}件]`;
  }
  if (!content) return null;

  const time = message.createdAt.toLocaleString('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const author = message.member?.displayName ?? message.author.username;
  const oneLine = content.replace(/\s+/g, ' ').slice(0, 1000);

  return `[${time}] ${author}: ${oneLine}`;
}
