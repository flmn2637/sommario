import { z } from 'zod';
import dotenv from 'dotenv';
dotenv.config();

const envSchema = z.object({
  DISCORD_TOKEN: z.string().min(1),
  DISCORD_CLIENT_ID: z.string().min(1),
  DISCORD_GUILD_ID: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().min(1),
  CLAUDE_MODEL: z.string().default('claude-opus-5'),
  MAX_MESSAGES: z.coerce.number().int().positive().default(500),
  MAX_MESSAGES_HARD_CAP: z.coerce.number().int().positive().default(2000),
  PROMPT_PATH: z.string().default('PROMPT.md'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('❌ 環境変数エラー:');
  for (const issue of result.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const env = result.data;

export const config = {
  discord: {
    token: env.DISCORD_TOKEN,
    clientId: env.DISCORD_CLIENT_ID,
    guildId: env.DISCORD_GUILD_ID,
  },
  anthropic: {
    apiKey: env.ANTHROPIC_API_KEY,
    model: env.CLAUDE_MODEL,
  },
  summarizer: {
    maxMessages: env.MAX_MESSAGES,
    hardCapMessages: env.MAX_MESSAGES_HARD_CAP,
    promptPath: env.PROMPT_PATH,
  },
} as const;
