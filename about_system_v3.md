
# Catch Me If You Can
## Arquitetura Corporativa - Versão 3.0

> Sistema distribuído de monitoramento e identificação de pessoas foragidas baseado em Event-Driven Architecture.

---

# Visão Executiva

O sistema Catch Me If You Can foi projetado para processar grandes volumes de imagens em tempo real, identificar potenciais foragidos através de modelos de visão computacional e disponibilizar alertas operacionais para autoridades através de uma plataforma web em tempo real.

A arquitetura prioriza:

- Escalabilidade horizontal
- Baixa latência
- Alta disponibilidade
- Observabilidade completa
- Comunicação assíncrona
- Baixo acoplamento entre serviços

---

# Stack Tecnológica Oficial

## Backend Core

- Go
- Apache Kafka
- PostgreSQL
- Redis

## Dashboard

- Ruby on Rails
- Hotwire
- Turbo
- Stimulus
- Action Cable
- Karafka

## Observabilidade

- OpenTelemetry
- Prometheus
- Grafana
- Loki
- Tempo

## Infraestrutura

- Docker
- Kubernetes
- Kafka Cluster (3+ brokers)

---

# Princípios Arquiteturais

## Event-Driven First

Toda comunicação ocorre através de eventos Kafka.

Não existem chamadas síncronas entre serviços.

## Ownership por Domínio

Cada squad é dona de seu contexto.

## Escalabilidade Horizontal

Qualquer componente pode aumentar capacidade sem impacto nos demais.

## Idempotência

Todo consumidor deve suportar reprocessamento.

## Observabilidade Obrigatória

Todo evento deve possuir:

- trace_id
- event_id
- timestamp
- version

---

# Arquitetura Geral

```text
[Câmeras / Mobile / APIs]

        │
        ▼

┌───────────────────────┐
│ Squad 1 - Captura     │
└───────────────────────┘

        │

        ▼

Kafka: raw.images

        │

        ▼

┌───────────────────────┐
│ Squad 2 - IA          │
└───────────────────────┘

        │

        ▼

Kafka: faces.validated

        │

        ▼

┌───────────────────────┐
│ Squad 3 - Matching    │
└───────────────────────┘

        │

        ▼

Kafka: alerts.*

        │

 ┌──────┼─────────┐
 ▼      ▼         ▼

Squad4 Squad5  Squad6
```

---

# Squad 1 - Captura de Fotos

## Objetivo

Receber, validar e normalizar imagens provenientes de câmeras, aplicativos móveis e integrações externas.

## Responsabilidades

- Recebimento HTTP/2
- Recebimento gRPC
- Recebimento MQTT
- Validação de arquivos
- Inclusão de metadados
- Publicação em raw.images
- Métricas de ingestão

## Stack

- Go
- Kafka
- Prometheus

## Importância

5/5

---

# Squad 2 - Filtro de Qualidade e IA

## Objetivo

Validar imagens, detectar faces humanas e gerar embeddings faciais para análise posterior.

## Responsabilidades

- Consumo de raw.images
- Detecção facial
- Avaliação de qualidade
- Geração de embeddings
- Publicação em faces.validated
- Publicação em faces.rejected

## Decisão Arquitetural

A inferência será executada diretamente em Go utilizando ONNX Runtime.

Não haverá microsserviços Python dedicados.

Benefícios:

- Menor latência
- Menos deploys
- Menor custo operacional
- Menor complexidade de observabilidade

## Stack

- Go
- ONNX Runtime
- Kafka

## Importância

5/5

---

# Squad 3 - Comportamento, Vinculação e Matching

## Objetivo

Realizar matching vetorial e gerar alertas com níveis de confiança.

## Responsabilidades

- Consumo de faces.validated
- Consulta vetorial
- Similaridade por cosseno
- Histórico comportamental
- Controle de falsos positivos
- Publicação de alertas

## Eventos Produzidos

- alerts.high_confidence
- alerts.medium_confidence
- faces.no_match

## Stack

- Go
- PostgreSQL
- pgvector
- Redis

## Importância

5/5

---

# Squad 4 - Acionamento e Alertas

## Objetivo

Entregar alertas para canais externos.

## Responsabilidades

- SMS
- WhatsApp
- Email
- Retry
- Circuit Breaker
- Rate Limiting

## Observação

Squad 4 não envia WebSocket diretamente.

O papel dela é apenas publicar eventos e realizar notificações externas.

## Stack

- Go
- Kafka
- Redis

## Importância

4/5

---

# Squad 5 - Painel de Autoridades

## Objetivo

Fornecer uma interface operacional em tempo real.

## Funcionalidades

- CRUD de fugitivos
- CRUD de autoridades
- Histórico operacional
- Auditoria
- Relatórios
- Mapa em tempo real

## Fluxo Tempo Real

```text
Kafka
 ↓
Karafka Consumer
 ↓
Rails
 ↓
Action Cable
 ↓
Browser
```

## Stack

- Ruby on Rails
- Hotwire
- Turbo
- Stimulus
- Action Cable
- Karafka
- PostgreSQL
- Redis

## Importância

4/5

---

# Squad 6 - Observabilidade e Governança

## Objetivo

Garantir rastreabilidade completa da plataforma.

## Responsabilidades

- Tracing distribuído
- Métricas
- Logs
- SLOs
- DLQ
- Testes de carga

## Stack

- OpenTelemetry
- Prometheus
- Grafana
- Loki
- Tempo

## Importância

5/5

---

# Tópicos Kafka

```text
raw.images

faces.validated
faces.rejected
faces.no_match

alerts.high_confidence
alerts.medium_confidence

notifications.status

feedback.alerts.confirmed
```

---

# Estratégia de Escalabilidade

## Kafka

- 3 brokers mínimo
- Replication Factor 3
- Consumer Groups
- Particionamento por camera_id

## Go

Escalabilidade horizontal irrestrita.

## Rails

- múltiplas instâncias
- Redis compartilhado
- Action Cable distribuído

---

# SLOs

- 99.9% das imagens processadas em menos de 3 segundos
- 99.99% de disponibilidade do painel
- Falso positivo inferior a 5%

---

# Recomendações do Líder Técnico

Implementação inicial:

1. Squad 1
2. Squad 2
3. Squad 5
4. Squad 6

Matching pode iniciar mockado.

Toda squad deve publicar métricas desde o primeiro dia.

Todo tópico Kafka deve possuir schema versionado.

Todo fluxo crítico deve possuir DLQ.

---

# Conclusão

A arquitetura foi projetada para suportar processamento massivo de eventos, crescimento horizontal e atualização em tempo real para autoridades, utilizando uma stack simplificada baseada em Go, Kafka e Rails.
