---
id: monday-report
type: routine
when: "пн 09:00"
---
# рутина · отчёт по понедельникам

- когда: пн 09:00
- что: 1c-export → reconcile → report-draft → report-critic
- кто подтверждает: [[{role} sales head]] до 10:00
- стоп: файл `STOP` в корне папки, рутина пропускает запуск и пишет строку
- след: строка в [[{log} report runs]] на каждый запуск
