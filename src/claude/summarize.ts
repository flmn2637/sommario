import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

// PROMPT_PATH（既定: プロジェクトルートの PROMPT.md）が無い場合のフォールバック
const DEFAULT_SYSTEM_PROMPT = `あなたはDiscordチャンネルの会話ログを要約するアシスタントです。
入力は「[日時] 発言者: 内容」の形式で時系列に並んだログです。これを読み、日本語で以下の観点を簡潔にまとめてください。

- 話題ごとの流れ（見出し + 箇条書き）
- 決定事項・結論
- 未解決の質問や次のアクション（あれば）

前置きや締めの挨拶は不要です。ログに書かれていない情報は書かないでください。`;

// AGENTS.md的に、コードを触らずプロンプトだけ編集できるようファイルから都度読み込む
function loadSystemPrompt(): string {
  const promptPath = path.resolve(process.cwd(), config.summarizer.promptPath);
  try {
    const content = fs.readFileSync(promptPath, 'utf-8').trim();
    if (content.length > 0) return content;
  } catch {
    console.warn(`[Bot] ${promptPath} が見つからないため既定のプロンプトを使用します`);
  }
  return DEFAULT_SYSTEM_PROMPT;
}

export async function summarizeTranscript(lines: string[]): Promise<string> {
  const transcript = lines.join('\n');

  const response = await client.messages.create({
    model: config.anthropic.model,
    max_tokens: 8192,
    system: loadSystemPrompt(),
    messages: [
      {
        role: 'user',
        content: `以下はDiscordチャンネルの会話ログです。要約してください。\n\n${transcript}`,
      },
    ],
  });

  const textBlock = response.content.find(
    (block): block is Anthropic.TextBlock => block.type === 'text',
  );
  return textBlock?.text ?? '要約を生成できませんでした。';
}
