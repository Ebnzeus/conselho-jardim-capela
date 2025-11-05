# Pesquisa - Diário Oficial de São Paulo

## URL Principal
https://diariooficial.prefeitura.sp.gov.br/

## Funcionalidades Disponíveis

### 1. Busca em Matérias
- Campo de busca por palavras-chave
- Busca avançada com filtros:
  - Tipo de resultado: Qualquer resultado ou Resultado exato
  - Versão do diário: Após 01/03/2023, Anterior a 01/03/2023, Indeterminada, Personalizada
  - Período personalizado com data início e fim

### 2. Busca em Negócios
- Campo de busca por objeto

### 3. Edição Online
- Visualização da edição do dia
- Download da versão certificada em PDF

## Limitações
- **Não possui API pública** para acesso programático
- Acesso apenas via interface web
- Necessário fazer scraping para automatizar

## Estratégia de Implementação

### Opção 1: Web Scraping (Recomendada)
1. Fazer requisições HTTP para buscar "Jardim Capela"
2. Parsear HTML das páginas de resultado
3. Extrair publicações relevantes
4. Armazenar no banco de dados

### Opção 2: Pré-cadastro Manual + Atualização Periódica
1. Cadastrar manualmente as principais leis municipais
2. Sistema de scraping periódico (semanal) para novas publicações
3. Notificação aos gestores quando encontrar algo novo

## Leis Municipais Relevantes para Pré-cadastro

### Conselhos Gestores
- Lei Municipal nº 13.399/2002 - Criação dos Conselhos Gestores de Saúde
- Decreto Municipal nº 43.407/2003 - Regulamenta Conselhos Gestores

### Direitos dos Moradores
- Lei Orgânica do Município de São Paulo
- Lei Municipal nº 16.050/2014 - Plano Diretor Estratégico
- Lei Municipal nº 16.402/2016 - Parcelamento, Uso e Ocupação do Solo

### Obrigações da Prefeitura
- Lei de Responsabilidade Fiscal
- Lei de Acesso à Informação (Lei Federal nº 12.527/2011)
- Código de Obras e Edificações

### Orçamento
- LDO (Lei de Diretrizes Orçamentárias) - Anual
- LOA (Lei Orçamentária Anual) - Anual

## Próximos Passos
1. Criar script de seed com leis pré-cadastradas
2. Implementar sistema de scraping básico
3. Agendar execução periódica (cron job)
4. Sistema de notificação para gestores
