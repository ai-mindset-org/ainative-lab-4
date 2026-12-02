# сетап

Нужны git и Node.js 18+ (`brew install git node`) и агент: Claude Code или Codex.

## три команды

```
git clone https://github.com/ai-mindset-org/ainative-lab-4 ~/ain4-harness
~/ain4-harness/bin/new.sh ~/company
cd ~/company && claude        # или codex
```

`new.sh` разворачивает папку процесса по всем фазам примера, по коммиту на фазу, и открывает граф на http://localhost:4747/. Без браузера: `NO_OPEN=1 ~/ain4-harness/bin/new.sh ~/company`.

## своя компания

Анкета – JSON с девятью полями: `name`, `company`, `level`, `process`, `owner`, `now`, `agent`, `human`, `number`. Образец – `kit/answers/acme.json`.

```
cp ~/ain4-harness/kit/answers/acme.json ~/my.json   # переписать под себя
~/ain4-harness/bin/new.sh ~/company --answers ~/my.json
```

Свой процесс – перепиши `processes/` (карточка процесса и карта из пяти полей) и `tasks/` (карточка задачи).

## что где лежит в папке

- `AGENTS.md` – правила для любого агента; `CLAUDE.md` одной строкой `@AGENTS.md`, поэтому Claude Code и Codex читают одно и то же
- `company.md` – компания одной страницей, агент начинает с неё
- `skills/` – навыки полос; на фазе 12 они копируются в `.claude/skills/<имя>/SKILL.md` и `.agents/skills/<имя>/SKILL.md`, где их находят Claude Code и Codex
- `tools/` – подключения к системам компании: только чтение, ключи в окружении
- `gates/` – места, где агент останавливается и ждёт человека
- `bin/check.mjs` – проверка цифр кодом: `node bin/check.mjs`

## другие команды

| что | команда |
|---|---|
| открыть свою папку снова | `~/ain4-harness/bin/open.sh ~/company` |
| сборка с остановками после фаз | `~/ain4-harness/bin/demo.sh ~/Demos/company-try --pace 1 --stops` |
| копия папки с историей | `~/ain4-harness/bin/fork.sh ~/company ~/company-try` |
| остановить граф | `~/ain4-harness/bin/stop.sh [порт]` |

Без установки: Chrome, Arc или Edge → https://ain4-harness.lab.aimindset.org/ → Local → «выбрать папку».
