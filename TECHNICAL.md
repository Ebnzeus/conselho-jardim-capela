# Documentação Técnica - Conselho Gestor Jardim Capela

## Índice

1. [Arquitetura do Sistema](#arquitetura-do-sistema)
2. [Sistema de Agregação Multi-Source](#sistema-de-agregação-multi-source)
3. [Autenticação e Autorização](#autenticação-e-autorização)
4. [Banco de Dados](#banco-de-dados)
5. [APIs e Integrações](#apis-e-integrações)
6. [Deploy e Infraestrutura](#deploy-e-infraestrutura)

---

## Arquitetura do Sistema

O projeto utiliza uma arquitetura **full-stack TypeScript** com comunicação type-safe entre frontend e backend através do tRPC.

### Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  React 19 + TypeScript + Tailwind CSS 4              │  │
│  │  - Wouter (routing)                                   │  │
│  │  - tRPC React Query (data fetching)                   │  │
│  │  - Shadcn/ui (components)                             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/tRPC
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         Backend                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Node.js 22 + Express 4 + tRPC 11                     │  │
│  │  - Type-safe API procedures                           │  │
│  │  - Superjson serialization                            │  │
│  │  - Manus OAuth integration                            │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  News Aggregator (Multi-Source)                       │  │
│  │  - Google News RSS                                     │  │
│  │  - YouTube RSS                                         │  │
│  │  - Reddit JSON API                                     │  │
│  │  - NewsAPI.org                                         │  │
│  │  - G1 São Paulo (scraping)                            │  │
│  │  - Prefeitura SP (scraping)                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Scheduler (node-cron)                                │  │
│  │  - Execução automática a cada 6 horas                 │  │
│  │  - Logs de execução                                   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Banco de Dados                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  MySQL 8.0 / TiDB Cloud                               │  │
│  │  - Drizzle ORM                                        │  │
│  │  - Type-safe queries                                  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  Serviços Externos                           │
│  - Manus OAuth (autenticação)                                │
│  - Manus LLM (enriquecimento de notícias)                    │
│  - S3 (armazenamento de arquivos)                            │
│  - NewsAPI.org (agregação de notícias)                       │
└─────────────────────────────────────────────────────────────┘
```

### Fluxo de Dados

O fluxo típico de uma requisição no sistema:

1. **Cliente** faz uma requisição através do tRPC client
2. **tRPC Router** valida os parâmetros e executa o procedure correspondente
3. **Procedure** chama funções de `server/db.ts` para acessar o banco de dados
4. **Drizzle ORM** executa queries type-safe no MySQL/TiDB
5. **Resposta** é serializada com Superjson e retornada ao cliente
6. **React Query** atualiza o cache e re-renderiza componentes

---

## Sistema de Agregação Multi-Source

O sistema de agregação é o componente mais complexo do projeto, responsável por buscar, processar e armazenar notícias de múltiplas fontes.

### Arquitetura do Agregador

```typescript
// Fluxo simplificado
async function runNewsAggregator(topicId?: number) {
  // 1. Buscar temas ativos
  const topics = await getActiveTopics(topicId);
  
  // 2. Para cada tema
  for (const topic of topics) {
    // 3. Buscar em múltiplas fontes (paralelo)
    const results = await searchMultipleSources(topic.keywords);
    
    // 4. Deduplic ar por hash de conteúdo
    const uniqueNews = deduplicateNews(results);
    
    // 5. Enriquecer com IA (com fallback)
    const enrichedNews = await enrichWithAI(uniqueNews, topic);
    
    // 6. Salvar no banco de dados
    await saveAggregatedNews(enrichedNews, topic.id);
  }
  
  // 7. Registrar log de execução
  await logExecution(results);
}
```

### Fontes de Dados

| Fonte | Tipo | Frequência de Atualização | Cobertura |
|-------|------|---------------------------|-----------|
| **Google News RSS** | Feed RSS | Tempo real | Nacional/Regional |
| **YouTube RSS** | Feed RSS | Tempo real | Vídeos |
| **Reddit JSON API** | API REST | Tempo real | Discussões |
| **NewsAPI.org** | API REST | 15 minutos | 150.000+ fontes |
| **G1 São Paulo** | Web Scraping | Manual | Regional SP |
| **Prefeitura SP** | Web Scraping | Manual | Oficial |

### Deduplicação

O sistema utiliza **hash SHA-256** do conteúdo normalizado para evitar notícias duplicadas:

```typescript
function generateContentHash(news: NewsItem): string {
  const normalized = `${news.title}${news.summary}${news.sourceUrl}`
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  
  return crypto
    .createHash('sha256')
    .update(normalized)
    .digest('hex');
}
```

### Enriquecimento com IA

Cada notícia é processada por um modelo de linguagem (LLM) para:

1. **Categorização**: Identificar tema principal
2. **Relevância**: Calcular score de 0-100
3. **Extração de entidades**: Identificar locais, pessoas, organizações
4. **Resumo**: Gerar resumo conciso (se necessário)

**Fallback**: Se a IA atingir rate limit, a notícia é salva com dados básicos (título, resumo, fonte, URL) sem processamento.

### Cache e Performance

- **Cache de 6 horas**: Evita buscas repetidas para o mesmo tema
- **Busca paralela**: Todas as fontes são consultadas simultaneamente com `Promise.all()`
- **Timeout**: Cada fonte tem timeout de 10 segundos para evitar travamentos
- **Retry**: Até 3 tentativas com backoff exponencial

### Agendamento Automático

O sistema executa automaticamente a cada **6 horas** (0:00, 6:00, 12:00, 18:00):

```typescript
// server/newsScheduler.ts
cron.schedule('0 0,6,12,18 * * *', async () => {
  console.log('[News Scheduler] Running aggregator...');
  await runNewsAggregator();
});
```

---

## Autenticação e Autorização

### Manus OAuth

O sistema utiliza **Manus OAuth** para autenticação de usuários:

1. Usuário clica em "Login"
2. Redirecionado para portal OAuth do Manus
3. Após autenticação, retorna para `/api/oauth/callback`
4. Backend valida token e cria sessão com cookie HTTP-only
5. Sessão é mantida por 30 dias

### Controle de Acesso

O sistema possui dois níveis de acesso:

| Papel | Permissões |
|-------|-----------|
| **Admin** | Acesso total ao painel administrativo, moderação de conteúdo, gerenciamento de temas |
| **User** | Visualização de conteúdo público, cadastro de morador |

**Nota**: O primeiro usuário (owner) é automaticamente promovido a admin.

### Procedures Protegidos

```typescript
// Exemplo de procedure protegido
export const protectedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// Exemplo de procedure admin
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
  return next({ ctx });
});
```

---

## Banco de Dados

### Schema Principal

O banco de dados utiliza **MySQL 8.0** ou **TiDB Cloud** com as seguintes tabelas principais:

#### Tabela `users`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | INT (PK) | ID auto-incrementado |
| `openId` | VARCHAR(64) | ID único do Manus OAuth |
| `name` | TEXT | Nome do usuário |
| `email` | VARCHAR(320) | Email |
| `role` | ENUM | `admin` ou `user` |
| `createdAt` | TIMESTAMP | Data de criação |
| `lastSignedIn` | TIMESTAMP | Último login |

#### Tabela `news`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | INT (PK) | ID auto-incrementado |
| `title` | VARCHAR(500) | Título da notícia |
| `content` | TEXT | Conteúdo completo |
| `imageUrl` | TEXT | URL da imagem |
| `published` | BOOLEAN | Publicada ou rascunho |
| `featured` | BOOLEAN | Destaque na home |
| `publishedAt` | TIMESTAMP | Data de publicação |

#### Tabela `aggregatedNews`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | INT (PK) | ID auto-incrementado |
| `title` | VARCHAR(500) | Título da notícia |
| `summary` | TEXT | Resumo |
| `sourceUrl` | TEXT | URL da fonte original |
| `sourceName` | VARCHAR(255) | Nome da fonte |
| `topicId` | INT (FK) | Tema relacionado |
| `relevanceScore` | INT | Score de relevância (0-100) |
| `approved` | BOOLEAN | Aprovada para publicação |
| `featured` | BOOLEAN | Destaque |
| `contentHash` | VARCHAR(64) | Hash para deduplicação |
| `publishedAt` | TIMESTAMP | Data de publicação original |

#### Tabela `aggregationTopics`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | INT (PK) | ID auto-incrementado |
| `name` | VARCHAR(255) | Nome do tema |
| `keywords` | TEXT | Palavras-chave (JSON array) |
| `description` | TEXT | Descrição |
| `active` | BOOLEAN | Ativo ou inativo |

#### Tabela `aggregationLogs`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | INT (PK) | ID auto-incrementado |
| `topicId` | INT (FK) | Tema processado |
| `newsFound` | INT | Quantidade de notícias encontradas |
| `newsSaved` | INT | Quantidade salva no banco |
| `executionTime` | INT | Tempo de execução (ms) |
| `status` | ENUM | `success`, `partial`, `error` |
| `errorMessage` | TEXT | Mensagem de erro (se houver) |
| `createdAt` | TIMESTAMP | Data de execução |

### Migrações

O projeto utiliza **Drizzle Kit** para gerenciar migrações:

```bash
# Gerar migração a partir do schema
pnpm drizzle-kit generate

# Aplicar migrações no banco
pnpm db:push
```

---

## APIs e Integrações

### NewsAPI.org

**Documentação**: https://newsapi.org/docs

**Configuração**:
```typescript
const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const url = `https://newsapi.org/v2/everything?q=${keywords}&language=pt&apiKey=${NEWSAPI_KEY}`;
```

**Limites**:
- 100 requisições/dia (plano gratuito)
- 1000 requisições/dia (plano pago)

### Manus LLM

**Configuração**:
```typescript
import { invokeLLM } from "./server/_core/llm";

const response = await invokeLLM({
  messages: [
    { role: "system", content: "Você é um assistente..." },
    { role: "user", content: "Analise esta notícia..." }
  ]
});
```

**Fallback**: Se rate limit for atingido, o sistema salva notícias sem processamento de IA.

### S3 Storage

**Configuração**:
```typescript
import { storagePut } from "./server/storage";

const { url } = await storagePut(
  `uploads/${userId}/${filename}`,
  fileBuffer,
  "image/jpeg"
);
```

---

## Deploy e Infraestrutura

### Plataforma Manus

O projeto é hospedado na **Plataforma Manus** que fornece:

- ✅ Hospedagem gerenciada
- ✅ SSL automático
- ✅ Domínio customizado
- ✅ Backups automáticos
- ✅ Escalabilidade automática
- ✅ Monitoramento e logs

### Variáveis de Ambiente

Todas as variáveis são injetadas automaticamente pela plataforma:

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | String de conexão MySQL/TiDB |
| `JWT_SECRET` | Segredo para assinatura de tokens |
| `VITE_APP_ID` | ID da aplicação Manus OAuth |
| `OAUTH_SERVER_URL` | URL do servidor OAuth |
| `NEWSAPI_KEY` | Chave de API do NewsAPI.org |
| `BUILT_IN_FORGE_API_KEY` | Chave para serviços Manus (LLM, Storage) |

### Processo de Build

```bash
# Instalar dependências
pnpm install

# Build do frontend
pnpm build:client

# Build do backend
pnpm build:server

# Iniciar em produção
pnpm start
```

### Monitoramento

O sistema registra logs detalhados de:

- Execuções do agregador
- Erros de API
- Autenticações
- Operações de banco de dados

Logs são acessíveis através do painel administrativo em `/admin/noticias-agregadas` → aba "Logs".

---

## Manutenção e Troubleshooting

### Problemas Comuns

**1. Agregador não encontra notícias**

- Verificar se as palavras-chave estão corretas
- Confirmar que o tema está ativo
- Checar logs de execução para erros

**2. Rate limit da IA**

- Sistema automaticamente usa fallback
- Notícias são salvas com dados básicos
- Aguardar reset do rate limit (geralmente 1 hora)

**3. Erro ao salvar notícia (campo muito grande)**

- Verificar se `summary` ou `content` excedem limite do MySQL (65KB para TEXT)
- Sistema já implementa limpeza de HTML e truncamento

### Scripts Úteis

```bash
# Executar agregador manualmente
npx tsx server/newsAggregator.ts

# Limpar notícias duplicadas
npx tsx server/cleanDuplicates.ts

# Verificar saúde do banco de dados
pnpm db:studio
```

---

**Documentação mantida por**: Elizeu Nascimento (CNPJ: 63.251.489/0001-94)  
**Última atualização**: Janeiro 2026
