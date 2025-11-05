# Scripts de Automação

## seed-legislation.ts
Popula o banco de dados com as principais leis municipais de São Paulo.

**Execução:**
```bash
npx tsx scripts/seed-legislation.ts
```

**Conteúdo:**
- 17 leis municipais pré-cadastradas
- Categorias: Conselhos Gestores, Direitos dos Moradores, Obrigações da Prefeitura, LDO/LOA

## scrape-diario-oficial.ts
Busca automaticamente por publicações no Diário Oficial de São Paulo relacionadas ao "Jardim Capela".

**Execução manual:**
```bash
npx tsx scripts/scrape-diario-oficial.ts
```

**Execução automática (recomendado):**
Configurar cron job para executar semanalmente:
```bash
# Adicionar ao crontab (executar toda segunda-feira às 9h)
0 9 * * 1 cd /path/to/project && npx tsx scripts/scrape-diario-oficial.ts
```

**Funcionalidades:**
- Busca por "Jardim Capela" no Diário Oficial
- Verifica se a publicação já existe no banco
- Salva novas publicações automaticamente
- Notifica gestores quando encontra novidades

## Próximos Passos

### 1. Melhorar o Scraping
- Instalar biblioteca de parsing HTML (cheerio)
- Extrair mais informações (data, número de referência, etc.)
- Tratar erros e timeouts

### 2. Sistema de Notificação
- Enviar e-mail para gestores quando encontrar novas publicações
- Usar sistema de notificações do Manus

### 3. Agendamento Automático
- Configurar cron job no servidor
- Ou usar sistema de agendamento do Manus (se disponível)

### 4. Dashboard de Monitoramento
- Adicionar página no admin para ver histórico de buscas
- Mostrar últimas publicações encontradas
- Estatísticas de atualizações
