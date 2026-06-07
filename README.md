# Catch Me If You Can

Sistema de monitoramento em tempo real para identificação de pessoas foragidas.

O projeto combina uma arquitetura distribuída e orientada a eventos com processamento de imagens em alta escala, fornecendo uma plataforma web para exibição de alertas, gerenciamento e acompanhamento operacional.

A interface principal é implementada em Ruby on Rails com suporte a Progressive Web App, enquanto o núcleo do processamento foi projetado para lidar com grandes volumes de dados e eventos de forma eficiente.

## Desenvolvimento local (Docker)

Ver [`../DOCKER.md`](../DOCKER.md).

```bash
# 1. infra na raiz
docker compose up -d

# 2. PWA
cd catch_me_if_you_can_pwa
docker compose up --build -d
docker compose exec web bundle exec rspec
docker compose logs -f web
```

Código montado em `/rails` — alterações refletem sem rebuild (exceto `Gemfile` ou `Dockerfile`).
