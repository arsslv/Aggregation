# Закрытая документация: aggregation.avkl.spb.ru

Публичный GitHub Actions по-прежнему публикует только `website/build`. Закрытая сборка использует собственную конфигурацию и генерируется в `website/private-site/build`, который игнорируется Git. 

>Не копировать закрытые исходники или результат сборки в публичные `docs`, `static` или `build`.

## 1. Собрать локально (PowerShell)

Создать папку вне репозитория, например `$HOME\Aggregation-private`, а в ней `docs` и `static`. Титульная страница — `docs/index.mdx` (если есть старый `index.md` с `slug: /`, переименовать его, не оставлять оба файла):

```mdx
---
slug: /
title: Закрытый раздел
displayed_sidebar: null
hide_table_of_contents: true
---

import PrivateSectionGrid from '@site/src/components/PrivateSectionGrid';

Здесь собраны рабочие материалы и планы исследований, доступные только приглашённым участникам.

<PrivateSectionGrid />
```

Карточка **AVKL** открывает `/avkl/`, где Docusaurus показывает карточку **План исследования** из бокового меню. Для неё нужен файл `docs/plan_analysis.md` с `title: План исследования` во front matter. Он остаётся вне репозитория и открывается по `/plan_analysis/`.

Остальные `.md` и `.mdx` добавлять в `docs`. Вложения помещать в `static` (например, `static/files/manual.pdf` доступен по ссылке `/files/manual.pdf`). Если вложений пока нет, оставить `static` пустым.

>Docusaurus копирует **всё** из `static`: не хранить там исходники, пароли и черновики. 

Из папки `website`:

```powershell
$env:AGGREGATION_PRIVATE_CONTENT = Join-Path $HOME 'Aggregation-private'
npm ci
npm run build:private
npm run serve -- private-site --host 127.0.0.1 --port 3001
```

Для первого развёртывания использовать пробную страницу и несекретное вложение. Загружать настоящие материалы только после проверки доступа.

## 2. Настроить локальный Nginx (Ubuntu 24.04)

Проверить, что `8081` свободен (`sudo ss -ltnp 'sport = :8081'`). Если занят, выбрать другой порт и заменить его в конфиге, маршруте Tunnel и командах проверки. 

>Не менять `mtproto-masking`, публичные слушатели и правила входящего трафика.

```bash
sudo apt update
sudo apt install apache2-utils
sudo install -d -o root -g www-data -m 0750 /var/www/aggregation-private
sudo htpasswd -cB /etc/nginx/aggregation-private.htpasswd admin
sudo chown root:www-data /etc/nginx/aggregation-private.htpasswd
sudo chmod 640 /etc/nginx/aggregation-private.htpasswd
```

>Команду с `-c` выполнять **только если файла ещё нет**: она создаёт его заново. `admin` здесь — имя для сайта, не системный пользователь. `www-data` — стандартная группа воркеров Nginx на Ubuntu; если она изменена, использовать фактическую группу.

Скопировать [deploy/nginx.conf](deploy/nginx.conf) на сервер, например в `~/aggregation-private.nginx.conf`, и выполнить:

```bash
sudo install -m 0644 ~/aggregation-private.nginx.conf /etc/nginx/sites-available/aggregation-private
sudo ln -s /etc/nginx/sites-available/aggregation-private /etc/nginx/sites-enabled/aggregation-private
sudo nginx -t && sudo systemctl reload nginx
sudo ss -ltnp 'sport = :8081'
curl -sSI -H 'Host: aggregation.avkl.spb.ru' http://127.0.0.1:8081/
```

Ожидается слушатель `127.0.0.1:8081` (не `0.0.0.0:8081` и не `[::]:8081`) и ответ `401` с `WWW-Authenticate`. Если `nginx -t` не прошёл, не перезапускать Nginx: разобраться с ошибкой или убрать только новую ссылку из `sites-enabled`.

## 3. Подключить Cloudflare Tunnel

Выполнить на VPS команды [официального APT-репозитория Cloudflare для Ubuntu 24.04](https://pkg.cloudflare.com/#ubuntu-noble) для установки `cloudflared`. Затем:

1. В Cloudflare **Networking → Tunnels** создать туннель `aggregation-private`. Выполнить на VPS предложенную панелью команду `sudo cloudflared service install …`, дождаться статуса **Healthy**. 
2. Открыть **Routes → Add route → Published application**. Указать поддомен `aggregation`, зону `avkl.spb.ru`, без ограничения по пути, и сервис `http://127.0.0.1:8081`.
3. В зоне Cloudflare настроить Redirect Rule HTTP → HTTPS: wildcard pattern — http://aggregation.avkl.spb.ru/*, target URL — https://aggregation.avkl.spb.ru/${1} (permanent redirect 301), preserve query string.
4. В **Caching → Cache Rules** добавить правило **Bypass cache**: Custom filler expressions, Hostname equals aggregation.avkl.spb.ru, bypass cache.

## 4. Загрузить пробную сборку и проверить доступ

В PowerShell из `website` (подставить SSH-хост VPS):

```powershell
$key = 'C:\Users\User\Desktop\Arseniy\private_keys\private_key_admin_starsk.pem'
$archive = Join-Path $env:TEMP ('aggregation-private-' + [guid]::NewGuid() + '.tar.gz')

tar -czf $archive -C private-site/build .
if ($LASTEXITCODE -eq 0) {
    scp -i $key $archive 'admin@VPS_HOST:aggregation-private.tar.gz'
}
```

На VPS распаковать в новый каталог. Ссылка `current` переключается только после успешной распаковки, поэтому при обновлении удалённые из сборки страницы не останутся на сайте:

```bash
release=$(sudo mktemp -d /var/www/aggregation-private/release.XXXXXXXX) &&
  sudo tar --no-same-owner --no-same-permissions -xzf "$HOME/aggregation-private.tar.gz" -C "$release" &&
  sudo test -f "$release/index.html" &&
  sudo chgrp -R www-data "$release" &&
  sudo chmod -R u=rwX,g=rX,o= "$release" &&
  sudo ln -s "$release" /var/www/aggregation-private/next &&
  sudo mv -Tf /var/www/aggregation-private/next /var/www/aggregation-private/current
```

После успешной загрузки удалить временные архивы с VPS и ПК. Старые `release.*` не выдаются по HTTP; их можно удалить после проверки новой версии, оставив предыдущую для отката.

Проверить с клиентской машины (на Windows использовать `curl.exe`):

```bash
curl -sSI http://aggregation.avkl.spb.ru/
curl -sSI https://aggregation.avkl.spb.ru/
curl -sSI https://aggregation.avkl.spb.ru/search-index.json
curl -sSI -u admin https://aggregation.avkl.spb.ru/
```

>Ожидается редирект на HTTPS для первого запроса, `401` для запросов без логина и `200` после ввода пароля. 

## Управление пользователями

```bash
# Добавить пользователя или сменить ему пароль; без -c
sudo htpasswd -B /etc/nginx/aggregation-private.htpasswd test-user

# Отозвать доступ; перезагрузка Nginx не нужна
sudo htpasswd -D /etc/nginx/aggregation-private.htpasswd test-user
```
