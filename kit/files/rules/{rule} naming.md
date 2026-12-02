---
id: naming
type: rule
---
# нейминг-конвенция

Конвенция – правило про имена файлов. Одна на всю папку, для людей и агентов.

## зачем
- агент находит файл по имени, без поиска по содержимому: «входы недели от 07.12» – это `{raw} weekly inputs – 2026-12-07.csv`
- имя сразу говорит тип, суть и дату: актуальный отчёт отличается от октябрьского до открытия файла
- Obsidian и граф харнеса строят связи по именам: ссылка `[[{gate} owner sends report]]` ведёт ровно в один файл, переименование переписывает ссылки

## формат
`{тип} суть – YYYY-MM-DD.md`

- **тип** – в фигурных скобках первым словом, совпадает с разделом папки
- **суть** – два-четыре слова по-английски, строчными; текст внутри файла по-русски
- **дата** – в конце после короткого тире `–` с пробелами; у долгоживущих файлов (правила, скиллы, роли) даты нет
- расширение по содержимому: `.md` для текста, `.csv` для таблиц, `.html` для вида

## что значит дата
| тип | дата |
|---|---|
| `{raw}` | день получения: входы недели – понедельник, письмо – день письма |
| `{decision}` | день, когда решение принято |
| `{meeting}` | день встречи |
| `{run}` · `{eval}` · `{check}` | день запуска |
| `{task}` · `{draft}` | день, к которому нужен результат |
| `{project}` | день главного события, у Demo Day – 21.12 |

## типы этой папки
| тип | раздел | пример |
|---|---|---|
| `{raw}` | `raw/` | `{raw} weekly inputs – 2026-11-23.csv` |
| `{context}` | `context/` | `{context} systems.md` |
| `{index}` · `{check}` · `{page}` | `notes/` | `{check} reconcile – 2026-12-07.md` |
| `{task}` | `tasks/` | `{task} weekly numbers card – 2026-12-01.md` |
| `{run}` | `runs/` | `{run} first run codex – 2026-12-01.md` |
| `{process}` · `{map}` | `processes/` | `{map} launch update five fields.md` |
| `{role}` | `people/` | `{role} product lead.md` |
| `{person}` | `lab/` | `{person} Denis Smirnov.md` |
| `{project}` | `projects/` | `{project} demo day – 2026-12-21.md` |
| `{decision}` | `decisions/` | `{decision} first step to agent – 2026-12-02.md` |
| `{meeting}` | `meetings/` | `{meeting} trio map review – 2026-12-05.md` |
| `{rule}` | `rules/` | `{rule} numbers marked.md` |
| `{gate}` | `gates/` | `{gate} reconcile before draft.md` |
| `{skill}` | `skills/` | `{skill} collect-inputs.md` |
| `{tool}` | `tools/` | `{tool} team inputs.md` |
| `{draft}` | `drafts/` | `{draft} ceo update – 2026-12-07.md` |
| `{eval}` | `evals/` | `{eval} report rubric.md` |
| `{log}` · `{routine}` · `{dashboard}` | `logs/` · `routines/` · `dashboards/` | `{log} report runs.md` |

Без типа живут только точки входа в корне: `AGENTS.md`, `CLAUDE.md`, `README.md`, `company.md`.

## было → стало
| было | стало |
|---|---|
| `выгрузка.csv` | `raw/{raw} weekly inputs – 2026-11-23.csv` |
| `Отчет_ФИНАЛ_v2.md` | `raw/{raw} ceo update – 2026-11-23.md` |
| `отчет_октябрь_старый.md` | `raw/{raw} last month report – 2026-10-26.md` |

## файл без конвенции
Агент его не берёт в работу: имя не говорит, сырьё это или черновик и от какой даты. Он пишет владельцу процесса один вопрос: «`выгрузка.csv` – это входы недели от какого понедельника?» После ответа файл переименовывается, ссылки переписываются, работа идёт дальше.

**Проверка:** досье справа → «нейминг» прогоняет конвенцию по реальному списку файлов. Принцип записан в [[{context} naming]].
