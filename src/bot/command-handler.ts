import { Collection } from 'discord.js';
import type { Command } from './types';
import { summarize } from './commands/summarize';

const commandList: Command[] = [summarize];

export function loadCommands(): Collection<string, Command> {
  const map = new Collection<string, Command>();
  for (const cmd of commandList) {
    map.set(cmd.data.toJSON().name, cmd);
  }
  return map;
}

export { commandList };
