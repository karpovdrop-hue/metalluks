КАК ЗАПУСТИТЬ НА CLOUDFLARE PAGES

1. Загрузите всю эту папку в репозиторий GitHub (или задеплойте командой: npx wrangler pages deploy .)
   Папка functions должна лежать рядом с index.html.
2. Cloudflare → Workers & Pages → Create → Pages → подключите репозиторий.
   Build command: пусто. Output directory: /
3. Хранилище фото (бесплатно, карта не нужна):
   Storage & Databases → KV → Create namespace (назовите, например, metalluks-photos).
4. Проект Pages → Settings → Bindings → Add → KV namespace:
   Variable name: PHOTOS   (именно так, заглавными)   KV namespace: созданный в п.3
5. Settings → Variables and Secrets → Add:
   ADMIN_PASSWORD = придуманный длинный пароль (тип Secret).
6. Сделайте новый деплой (Deployments → Retry/Redeploy), чтобы настройки применились.

Админка: https://ВАШ-САЙТ/admin  (пароль из п.5). Ссылок на неё на сайте нет.
