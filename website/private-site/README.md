# Закрытая документация: aggregation.avkl.spb.ru

Публичный GitHub Actions по-прежнему публикует только `website/build`. Закрытая сборка использует собственную конфигурацию и генерируется в `website/private-site/build`, который игнорируется Git. Не копируйте закрытые исходники или результат сборки в публичные `docs`, `static` или `build`.

## 1. Собрать локально (PowerShell)

Создайте папку вне репозитория, например `$HOME\Aggregation-private`, а в ней `docs` и `static`. В `docs/index.md` задайте `slug: /` во front matter, чтобы главная открывалась по корню сайта:

```md
---
slug: /
---

# Закрытый раздел
```

Остальные `.md` и `.mdx` добавляйте в `docs`. Вложения кладите в `static` (например, `static/files/manual.pdf` доступен по ссылке `/files/manual.pdf`). Docusaurus копирует **всё** из `static`: не храните там исходники, пароли и черновики, которые не хотите раздавать читателям. Если вложений пока нет, оставьте `static` пустым.

Из папки `website`:

```powershell
$env:AGGREGATION_PRIVATE_CONTENT = Join-Path $HOME 'Aggregation-private'
npm ci
npm run build:private
```

Для первого развёртывания используйте пробную страницу и несекретное вложение. Загружайте настоящие материалы только после проверки доступа.

## 2. Настроить локальный Nginx (Ubuntu 24.04)

Проверьте, что `8081` свободен (`sudo ss -ltnp 'sport = :8081'`). Если занят, выберите другой порт и замените его в конфиге, маршруте Tunnel и командах проверки. Не меняйте `mtproto-masking`, публичные слушатели и правила входящего трафика.

```bash
sudo apt update
sudo apt install apache2-utils
sudo install -d -o root -g www-data -m 0750 /var/www/aggregation-private
sudo htpasswd -cB /etc/nginx/aggregation-private.htpasswd admin
sudo chown root:www-data /etc/nginx/aggregation-private.htpasswd
sudo chmod 640 /etc/nginx/aggregation-private.htpasswd
```

Команду с `-c` выполняйте **только если файла ещё нет**: она создаёт его заново. `admin` здесь — имя для сайта, не системный пользователь. `www-data` — стандартная группа воркеров Nginx на Ubuntu; если она изменена, используйте фактическую группу.

Скопируйте [deploy/nginx.conf](deploy/nginx.conf) на сервер, например в `~/aggregation-private.nginx.conf`, и выполните:

```bash
sudo install -m 0644 ~/aggregation-private.nginx.conf /etc/nginx/sites-available/aggregation-private
sudo ln -s /etc/nginx/sites-available/aggregation-private /etc/nginx/sites-enabled/aggregation-private
sudo nginx -t && sudo systemctl reload nginx
sudo ss -ltnp 'sport = :8081'
curl -sSI -H 'Host: aggregation.avkl.spb.ru' http://127.0.0.1:8081/
```

Ожидается слушатель `127.0.0.1:8081` (не `0.0.0.0:8081` и не `[::]:8081`) и ответ `401` с `WWW-Authenticate`. Если `nginx -t` не прошёл, не перезапускайте Nginx: разберитесь с ошибкой или уберите только новую ссылку из `sites-enabled`.

## 3. Подключить Cloudflare Tunnel

Выполните на VPS команды [официального APT-репозитория Cloudflare для Ubuntu 24.04](https://pkg.cloudflare.com/#ubuntu-noble) для установки `cloudflared`. Затем:

1. В Cloudflare **Networking → Tunnels** создайте туннель `aggregation-private`. Выполните на VPS предложенную панелью команду `sudo cloudflared service install …`, дождитесь статуса **Healthy**. Токен не помещайте в Git и не пересылайте. При ограниченном исходящем трафике проверьте доступ к Cloudflare на порту `7844`.
2. Откройте **Routes → Add route → Published application**. Укажите поддомен `aggregation`, зону `avkl.spb.ru`, без ограничения по пути, и сервис `http://127.0.0.1:8081`. Не создавайте `A`/`AAAA` на IP VPS. Если Tunnel не может создать DNS-запись из-за конфликта, сначала проверьте, что использует существующую запись. Для HTTPS в панели Cloudflare должен быть активный сертификат, покрывающий `aggregation.avkl.spb.ru`.
3. В зоне Cloudflare настройте для этого имени перенаправление HTTP → HTTPS (например, [Single Redirect](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-dashboard/) только для `http://aggregation.avkl.spb.ru/*`, с сохранением пути и query string). HTTP не должен показывать окно входа. На VPS отдельный TLS-сертификат не нужен: `cloudflared` и Nginx общаются по loopback.
4. В **Rules → Cache Rules** добавьте для этого имени правило **Bypass cache** (`http.host eq "aggregation.avkl.spb.ru"`). Проверьте, что более поздние правила не включают кэш обратно. Nginx тоже отдаёт `Cache-Control: private, no-store`.

Cloudflare Access для этой схемы не нужен: проверку логина и пароля выполняет Nginx.

## 4. Загрузить пробную сборку и проверить доступ

В PowerShell из `website` (подставьте SSH-хост VPS):

```powershell
$key = 'C:\Users\User\Desktop\Arseniy\private_keys\private_key_admin_starsk.pem'
$archive = Join-Path $env:TEMP ('aggregation-private-' + [guid]::NewGuid() + '.tar.gz')

tar -czf $archive -C private-site/build .
if ($LASTEXITCODE -eq 0) {
    scp -i $key $archive 'admin@VPS_HOST:aggregation-private.tar.gz'
}
```

На VPS распакуйте в новый каталог. Ссылка `current` переключается только после успешной распаковки, поэтому при обновлении удалённые из сборки страницы не останутся на сайте:

```bash
release=$(sudo mktemp -d /var/www/aggregation-private/release.XXXXXXXX) &&
  sudo tar --no-same-owner --no-same-permissions -xzf "$HOME/aggregation-private.tar.gz" -C "$release" &&
  sudo test -f "$release/index.html" &&
  sudo chgrp -R www-data "$release" &&
  sudo chmod -R u=rwX,g=rX,o= "$release" &&
  sudo ln -s "$release" /var/www/aggregation-private/next &&
  sudo mv -Tf /var/www/aggregation-private/next /var/www/aggregation-private/current
```

После успешной загрузки удалите временные архивы с VPS и ПК. Старые `release.*` не выдаются по HTTP; их можно удалить после проверки новой версии, оставив предыдущую для отката.

Проверьте с клиентской машины (на Windows используйте `curl.exe`):

```bash
curl -sSI http://aggregation.avkl.spb.ru/
curl -sSI https://aggregation.avkl.spb.ru/
curl -sSI https://aggregation.avkl.spb.ru/search-index.json
curl -sSI -u admin https://aggregation.avkl.spb.ru/
```

Ожидается редирект на HTTPS для первого запроса, `401` для запросов без логина и `200` после ввода пароля. Аналогично проверьте реальные URL JS и пробного вложения: `401` без входа, `200` с ним. После успешного запроса повторите проверку без логина, чтобы убедиться, что Cloudflare не отдаёт закэшированный ответ. Для проверки отзыва создайте тестового пользователя, убедитесь в `200`, удалите его и проверьте, что с теми же данными теперь `401`.

## Управление пользователями

```bash
# Добавить пользователя или сменить ему пароль; без -c
sudo htpasswd -B /etc/nginx/aggregation-private.htpasswd anna

# Отозвать доступ; перезагрузка Nginx не нужна
sudo htpasswd -D /etc/nginx/aggregation-private.htpasswd anna
```

Используйте разные длинные пароли для разных пользователей. Отзыв блокирует новые запросы, но не удаляет уже скачанные файлы.
