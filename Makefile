.PHONY: dev dev-backend dev-frontend

dev:
	docker-compose up --build

dev-backend:
	cd backend && go run cmd/server/main.go

dev-frontend:
	cd frontend && npm run dev
