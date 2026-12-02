#!/usr/bin/env node
// проверка кодом: каждая цифра в черновиках помечена «измерено» или «оценка»
import fs from 'node:fs';
import path from 'node:path';
const dir = path.join(process.cwd(), 'drafts');
let bad = 0;
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
  if (!f.endsWith('.md')) continue;
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    if (/\d/.test(line) && /^\d+\.|^\*\*/.test(line.trim()) && !/измерено|оценка/.test(line)) { bad++; console.log(`${f}: ${line.trim()}`); }
  }
}
console.log(bad ? `без пометки: ${bad}` : 'ok: все цифры помечены');
process.exit(bad ? 1 : 0);
