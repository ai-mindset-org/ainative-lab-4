---
id: monday-report
type: routine
when: "пн 09:00"
---
# рутина · отчёт по понедельникам

- когда: пн 09:00
- что: collect-inputs → reconcile → report-draft → report-critic
- кто подтверждает: [[{role} product lead]] до 10:00
- стоп: файл `STOP` в корне папки, рутина пропускает запуск и пишет строку
- след: строка в [[{log} report runs]] на каждый запуск
