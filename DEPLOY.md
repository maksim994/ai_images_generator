# Деплой на ai.mvmolkov.ru

## Требования

- Ubuntu / Debian
- Node.js 20 LTS
- Nginx
- Certbot (Let's Encrypt)

## 1. Подготовка сервера

```bash
sudo apt update && sudo apt upgrade -y

curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx
```

## 2. Директории

```bash
sudo mkdir -p /opt/ai-generator /var/lib/ai-generator
sudo chown -R $USER:$USER /opt/ai-generator
sudo chown -R $USER:$USER /var/lib/ai-generator
```

## 3. Клонирование и сборка

```bash
cd /opt/ai-generator
git clone https://github.com/maksim994/ai_images_generator.git app
cd app

cp .env.local.example .env.local
# Отредактировать .env.local:
# - GRSAI_API_KEY, S3_*, NEXTAUTH_SECRET, NEXTAUTH_URL=https://ai.mvmolkov.ru
# - DATABASE_URL="file:/var/lib/ai-generator/data.sqlite"
# - ADMIN_EMAIL, ADMIN_PASSWORD для первого админа

npx prisma generate
npx prisma migrate deploy
npx prisma db seed

npm ci --production=false
npm run build
```

## 4. Nginx

Создать `/etc/nginx/sites-available/ai.mvmolkov.ru`:

```nginx
server {
    listen 80;
    server_name ai.mvmolkov.ru;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/ai.mvmolkov.ru /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d ai.mvmolkov.ru
```

## 5. Systemd

Создать `/etc/systemd/system/ai-generator.service`:

```ini
[Unit]
Description=Nano Banana AI Image Generator
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/ai-generator/app
Environment=NODE_ENV=production
EnvironmentFile=/opt/ai-generator/app/.env.local
ExecStart=/usr/bin/node node_modules/next/dist/bin/next start
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Права для www-data на директорию данных:

```bash
sudo chown -R www-data:www-data /var/lib/ai-generator
sudo chown -R www-data:www-data /opt/ai-generator
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable ai-generator
sudo systemctl start ai-generator
```

## 6. Обновление (без потери данных)

```bash
cd /opt/ai-generator/app
git pull origin main
npm ci --production=false
npx prisma migrate deploy
npm run build
sudo systemctl restart ai-generator
```

Данные сохраняются: SQLite в `/var/lib/ai-generator/`, `.env.local` не перезаписывается, S3 — внешний.
