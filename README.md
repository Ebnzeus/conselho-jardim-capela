# Conselho Gestor Jardim Capela

**Projeto de Ação Social para a Comunidade do Jardim Capela, São Paulo - SP**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

---

## 📋 Sobre o Projeto

O **Conselho Gestor Jardim Capela** é uma plataforma digital desenvolvida para fortalecer a participação cidadã e a transparência na gestão comunitária do bairro Jardim Capela, localizado na Zona Sul de São Paulo. Este projeto social visa conectar moradores, lideranças comunitárias e o poder público através de tecnologia acessível e funcional.

### 🎯 Missão

Promover o desenvolvimento sustentável e o bem-estar da comunidade do Jardim Capela através de:

- **Transparência**: Divulgação de ações, decisões e legislação relevante
- **Participação**: Canais de comunicação direta entre moradores e conselho
- **Informação**: Agregação automática de notícias sobre a região
- **Memória**: Registro histórico das ações e conquistas da comunidade

### 🌍 Contexto Social

O Jardim Capela é um bairro da Zona Sul de São Paulo que enfrenta desafios típicos de regiões periféricas brasileiras: infraestrutura precária, falta de serviços públicos adequados e baixa representatividade política. Este projeto nasce da necessidade de amplificar a voz da comunidade e facilitar o acesso à informação.

---

## ✨ Funcionalidades Principais

### 1. **Portal de Notícias Unificado**

Sistema inteligente que agrega notícias de múltiplas fontes sobre o Jardim Capela e região:

- ✅ **6 fontes de dados**: Google News, YouTube, Reddit, NewsAPI.org, G1 São Paulo, Portal da Prefeitura SP
- ✅ **Agregação automática**: Execução programada a cada 6 horas
- ✅ **Moderação**: Sistema de aprovação antes da publicação
- ✅ **Deduplicação**: Evita notícias repetidas usando hash de conteúdo
- ✅ **Enriquecimento com IA**: Categorização, extração de relevância e entidades
- ✅ **Filtros por tema**: Organização por assuntos (Estrada do M'Boi Mirim, Leis e Projetos, Obras, etc.)

### 2. **Gestão de Conteúdo**

- **Notícias manuais**: Publicação de comunicados oficiais do conselho
- **Eventos**: Calendário de reuniões, assembleias e atividades comunitárias
- **Avisos**: Comunicações urgentes para a comunidade
- **Legislação**: Repositório de leis, decretos e projetos relevantes
- **Galeria multimídia**: Álbuns de fotos e vídeos das ações

### 3. **Cadastro de Moradores**

Sistema de registro para:
- Mapeamento demográfico da comunidade
- Canal de comunicação direta
- Participação em consultas e votações

### 4. **Painel Administrativo**

Interface completa para gestão do conselho:
- Moderação de conteúdo
- Gerenciamento de temas de notícias
- Visualização de logs e métricas
- Configurações do sistema

---

## 🏗️ Arquitetura Técnica

### Stack Tecnológico

**Frontend:**
- React 19 + TypeScript
- Tailwind CSS 4 (OKLCH color system)
- Wouter (roteamento)
- Shadcn/ui (componentes)
- tRPC React Query (comunicação type-safe)

**Backend:**
- Node.js 22 + Express 4
- tRPC 11 (API type-safe)
- Drizzle ORM (MySQL/TiDB)
- Superjson (serialização de tipos complexos)

**Infraestrutura:**
- Manus OAuth (autenticação)
- S3 (armazenamento de arquivos)
- Node-cron (agendamento de tarefas)
- Cheerio (web scraping)

### Sistema Multi-Source de Agregação

O coração do projeto é o **agregador inteligente de notícias** que:

1. **Busca paralela**: Consulta 6 fontes simultaneamente usando Promise.all()
2. **Processamento com IA**: Enriquece notícias com categorização e relevância
3. **Fallback resiliente**: Salva notícias mesmo quando IA atinge rate limit
4. **Cache inteligente**: Evita buscas repetidas com cache de 6 horas
5. **Logs detalhados**: Rastreabilidade completa de cada execução

```typescript
// Exemplo simplificado do fluxo
async function aggregateNews(topicId: number) {
  // 1. Buscar em múltiplas fontes
  const results = await searchMultipleSources(keywords);
  
  // 2. Deduplic ar por hash
  const unique = deduplicateNews(results);
  
  // 3. Enriquecer com IA (com fallback)
  const enriched = await enrichWithAI(unique);
  
  // 4. Salvar no banco
  await saveToDatabase(enriched);
}
```

---

## 🚀 Instalação e Configuração

### Pré-requisitos

- Node.js >= 22.0.0
- pnpm >= 9.0.0
- MySQL 8.0 ou TiDB Cloud
- Conta Manus (para OAuth e serviços)

### Instalação

```bash
# 1. Clonar repositório
git clone https://github.com/seu-usuario/conselho-jardim-capela.git
cd conselho-jardim-capela

# 2. Instalar dependências
pnpm install

# 3. Configurar variáveis de ambiente
# (As variáveis são injetadas automaticamente pela plataforma Manus)

# 4. Executar migrações do banco de dados
pnpm db:push

# 5. Iniciar servidor de desenvolvimento
pnpm dev
```

### Variáveis de Ambiente

O projeto utiliza as seguintes variáveis (gerenciadas pela plataforma Manus):

```env
DATABASE_URL=mysql://...
JWT_SECRET=...
VITE_APP_ID=...
OAUTH_SERVER_URL=...
NEWSAPI_KEY=...
BUILT_IN_FORGE_API_KEY=...
```

---

## 📊 Estrutura do Projeto

```
conselho-jardim-capela/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/            # Páginas da aplicação
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── lib/              # Utilitários e configurações
│   │   └── App.tsx           # Roteamento principal
│   └── public/               # Assets estáticos
├── server/                    # Backend Node.js
│   ├── routers.ts            # Definição de rotas tRPC
│   ├── db.ts                 # Queries do banco de dados
│   ├── newsAggregator.ts     # Agregador principal
│   ├── newsMultiSource.ts    # Busca em múltiplas fontes
│   ├── newsScheduler.ts      # Agendamento automático
│   └── _core/                # Infraestrutura (OAuth, LLM, etc.)
├── drizzle/                   # Schemas e migrações do banco
│   └── schema.ts             # Definição das tabelas
└── shared/                    # Tipos e constantes compartilhadas
```

---

## 🤝 Contribuindo

Este é um projeto open source e contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

### Diretrizes

- Siga o estilo de código existente (TypeScript + ESLint)
- Escreva testes para novas funcionalidades
- Documente mudanças significativas no README
- Mantenha commits atômicos e descritivos

---

## 📝 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

## 👥 Autores e Reconhecimentos

**Desenvolvimento:**
- **Elizeu Nascimento** (CNPJ: 63.251.489/0001-94)
- Desenvolvido com apoio da plataforma **Manus AI**

**Comunidade:**
- Conselho Gestor Jardim Capela
- Moradores e lideranças comunitárias do Jardim Capela

**Agradecimentos especiais:**
- Prefeitura de São Paulo - Secretaria Municipal de Habitação (SEHAB)
- Subprefeitura do M'Boi Mirim
- Todos os voluntários que contribuíram com feedback e testes

---

## 📞 Contato

**Email:** jardimcapelaconselhogestor@gmail.com  
**Telefone:** Jefferson: (11) 94857-2309 | Jessica: (11) 94857-2309  
**Endereço:** Jardim Capela, São Paulo - SP

**Website:** [https://jardimcapela-conselhogestor.manus.space](https://jardimcapela-conselhogestor.manus.space)

---

## 🌟 Apoie o Projeto

Este projeto é mantido por voluntários e depende do apoio da comunidade. Se você acredita no poder da tecnologia para transformar realidades sociais, considere:

- ⭐ Dar uma estrela neste repositório
- 🐛 Reportar bugs e sugerir melhorias
- 💻 Contribuir com código
- 📢 Divulgar o projeto em suas redes

---

**Desenvolvido com ❤️ para a comunidade do Jardim Capela**
