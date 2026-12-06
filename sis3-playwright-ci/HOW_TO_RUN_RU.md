# SIS 3 — что запускать (шпаргалка, можно удалить перед сдачей)

1. npm ci && npx playwright install chromium
2. npx playwright test                  -> все 15 тестов должны быть зелёными
3. CI=true npx playwright test          -> появятся blob-report/ и reports/junit.xml
4. Проверка forbidOnly: в любом тесте test( -> test.only( ; CI=true npx playwright test -> должен упасть; верните обратно
5. git push в ветку ci, открыть PR ci -> main, смотреть вкладку Actions
