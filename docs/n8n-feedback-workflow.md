# Сценарий n8n для формы обратной связи

Сайт tax.nepom.net отправляет сюда два вида сообщений: форму «Написать автору» и
заявку «напишите, когда можно будет поддержать». Сценарий проверяет данные,
пишет строку в Google Sheets и присылает уведомление в Telegram.

## Что уже развёрнуто (2026-12-19)

- Сценарий «tax.nepom.net feedback» (id `taxFeedback00001`) импортирован в
  n8n.nepom.net и опубликован. Адрес вебхука:
  `https://n8n.nepom.net/webhook/tax-feedback`.
- Таблица «tax.nepom.net — обратная связь», лист `Untitled`, учётные данные
  «Google Sheets account».
- Узла уведомления в развёрнутом сценарии нет: в n8n не заведены учётные
  данные Telegram или почты. Проверено запросами: preflight отвечает 204 с
  нужным заголовком, обычное сообщение попадает в таблицу, сообщение с
  заполненной ловушкой получает 200 и в таблицу не попадает.
- Импорт и публикация через CLI (`n8n import:workflow`, `n8n publish:workflow`)
  вступают в силу только после перезапуска контейнера n8n.

Файл для импорта: [n8n-feedback-workflow.json](n8n-feedback-workflow.json).
Он составлен вручную и в n8n не импортировался, поэтому после импорта проверьте
каждый узел: версии узлов в вашей установке могут отличаться.

## Что присылает сайт

`POST`, `Content-Type: application/json`:

```json
{
  "type": "feedback",
  "email": "user@example.com",
  "message": "Текст сообщения",
  "website": "",
  "page": "https://tax.nepom.net/",
  "ts": "2026-12-19T12:00:00.000Z"
}
```

- `type`: `feedback` (отзыв), `bug` (ошибка в расчёте), `partnership`
  (сотрудничество) или `notify` (сообщить о возможности поддержать; `message` пустой).
- `website`: поле-ловушка. У людей оно всегда пустое, боты его заполняют.

Сайт считает отправку успешной при любом ответе 2xx.

## Узлы

1. **Webhook**: метод POST, путь `tax-feedback`, Respond: «Using 'Respond to
   Webhook' Node». В Options → Allowed Origins (CORS) указать
   `https://tax.nepom.net`. С этой опцией n8n сам отвечает на preflight-запрос
   `OPTIONS` и добавляет `Access-Control-Allow-Origin`. Отдельный узел для
   OPTIONS не нужен. Если в вашей версии n8n такой опции нет, обновите n8n:
   без неё браузер заблокирует запрос.
2. **Validate** (Code): обрезает поля и выставляет `valid`. Сообщение
   отбрасывается, если заполнено `website`, неизвестен `type`, email не похож
   на адрес, сообщение длиннее 2000 символов или пустое (кроме `notify`).
   Значения, начинающиеся с `=`, `+`, `-`, `@`, получают апостроф в начале,
   чтобы таблица не выполнила их как формулу.
3. **Respond 200** (Respond to Webhook): всегда отвечает `200 {"ok": true}`,
   в том числе на отброшенные сообщения, чтобы бот не узнал, что его отсеяли.
4. **Valid?** (IF): дальше идут только сообщения с `valid = true`.
5. **Append to Sheet** (Google Sheets, Append Row): колонки `Дата`, `Тип`,
   `Email`, `Сообщение`, `Страница`.
6. **Notify Telegram** (Telegram, Send Message): тип, адрес и текст. Режим
   разметки не задан намеренно: чужой текст с символами Markdown иначе ломает
   отправку. Вместо Telegram можно поставить узел Send Email с теми же полями.

## Что настроить после импорта

1. Создать таблицу с листом `Feedback` и строкой заголовков:
   `Дата | Тип | Email | Сообщение | Страница`.
2. В узле Append to Sheet выбрать учётные данные Google и таблицу (вместо
   `PASTE_SPREADSHEET_ID`).
3. В узле Notify Telegram выбрать учётные данные бота и вписать свой chat ID
   (вместо `PASTE_TELEGRAM_CHAT_ID`).
4. Активировать сценарий и скопировать **Production URL** узла Webhook
   в переменную `VITE_FEEDBACK_WEBHOOK_URL` (build-time в Coolify), затем
   пересобрать сайт.

## Проверка

```bash
# preflight: в ответе должен быть Access-Control-Allow-Origin: https://tax.nepom.net
curl -i -X OPTIONS "$WEBHOOK_URL" \
  -H "Origin: https://tax.nepom.net" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type"

# обычное сообщение: 200, строка в таблице, уведомление
curl -i -X POST "$WEBHOOK_URL" \
  -H "Origin: https://tax.nepom.net" -H "Content-Type: application/json" \
  -d '{"type":"feedback","email":"test@example.com","message":"Проверка","website":"","page":"https://tax.nepom.net/","ts":"2026-12-19T12:00:00.000Z"}'

# ловушка: 200, но ни строки, ни уведомления
curl -i -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{"type":"feedback","email":"bot@example.com","message":"spam","website":"http://spam.example"}'
```

## Ограничения

Адрес вебхука виден в коде сайта, а CORS ограничивает только браузеры: любой
может слать POST напрямую. Проверки в узле Validate отсекают мусор, но не
целенаправленный спам. Если он появится, поставьте ограничение частоты на
стороне прокси или временно деактивируйте сценарий: сайт покажет посетителю
ошибку и предложит написать на `VITE_CONTACT_EMAIL`.
