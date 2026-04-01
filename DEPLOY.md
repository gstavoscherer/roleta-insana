# Deploy — gustavoscherer.com/roleta

## Arquitetura

```
Browser → Nginx (gustavoscherer.com)
              ├── /roleta/*        → frontend (static files)
              ├── /roleta/api/*    → Go backend :8080
              └── /roleta/ws/*     → Go backend :8080 (WebSocket)
```

## Pré-requisitos na VPS

```bash
# Go
wget https://go.dev/dl/go1.23.0.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.23.0.linux-amd64.tar.gz
echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc
source ~/.bashrc

# Node.js (pra build do frontend)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Nginx (se não tiver)
sudo apt install -y nginx
```

## 1. Clone o repositório

```bash
cd /opt
sudo git clone https://github.com/gstavoscherer/roleta-insana.git
sudo chown -R $USER:$USER /opt/roleta-insana
cd /opt/roleta-insana
```

## 2. Build do Backend

```bash
cd /opt/roleta-insana/backend
go build -o server cmd/server/main.go
```

## 3. Build do Frontend

O frontend precisa ser buildado com o base path `/roleta/`:

```bash
cd /opt/roleta-insana/frontend
npm ci

# Criar o build com base path
npx vite build --base=/roleta/
```

Os arquivos estáticos ficam em `frontend/dist/`.

## 4. Systemd Service (Backend)

```bash
sudo tee /etc/systemd/system/roleta.service << 'EOF'
[Unit]
Description=Roleta Insana Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/roleta-insana/backend
ExecStart=/opt/roleta-insana/backend/server
Environment=PORT=8080
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable roleta
sudo systemctl start roleta
sudo systemctl status roleta
```

## 5. Nginx Config

Adicionar dentro do `server` block do `gustavoscherer.com`:

```nginx
# Roleta Insana — static frontend
location /roleta/ {
    alias /opt/roleta-insana/frontend/dist/;
    try_files $uri $uri/ /roleta/index.html;
}

# Roleta Insana — API
location /roleta/api/ {
    proxy_pass http://127.0.0.1:8080/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

# Roleta Insana — WebSocket
location /roleta/ws/ {
    proxy_pass http://127.0.0.1:8080/ws/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_read_timeout 86400;
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Ajuste do Frontend pra subpath

O Vite config precisa do base path e o React Router precisa do basename.

**frontend/vite.config.ts** — adicionar `base`:
```typescript
export default defineConfig({
  plugins: [react()],
  base: '/roleta/',
  // ... rest
})
```

**frontend/src/main.tsx** — adicionar basename no BrowserRouter:
```tsx
<BrowserRouter basename="/roleta">
```

**frontend/src/pages/HomePage.tsx** — fetch com path relativo:
```tsx
const res = await fetch('/roleta/api/rooms', { method: 'POST' })
```

**frontend/src/hooks/useRoom.ts** — WS URL com subpath:
```tsx
const wsUrl = code
  ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/roleta/ws/${code}`
  : null
```

Depois de ajustar, rebuildar:
```bash
cd /opt/roleta-insana/frontend && npm run build
```

## 7. Testar

```bash
# Backend health
curl http://localhost:8080/api/rooms -X POST

# Frontend
curl -s https://gustavoscherer.com/roleta/ | head -3

# Abrir no browser
open https://gustavoscherer.com/roleta/
```

## Updates

```bash
cd /opt/roleta-insana
git pull

# Rebuild backend
cd backend && go build -o server cmd/server/main.go
sudo systemctl restart roleta

# Rebuild frontend
cd ../frontend && npm ci && npx vite build --base=/roleta/
```

## Logs

```bash
# Backend logs
sudo journalctl -u roleta -f

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```
