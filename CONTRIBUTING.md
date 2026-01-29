# Guia de Contribuição

Obrigado por considerar contribuir com o projeto **Conselho Gestor Jardim Capela**! Este é um projeto de ação social e toda ajuda é bem-vinda.

## Código de Conduta

Este projeto segue um código de conduta baseado em respeito, inclusão e colaboração. Ao participar, você concorda em:

- Ser respeitoso com todos os colaboradores
- Aceitar críticas construtivas
- Focar no que é melhor para a comunidade
- Demonstrar empatia com outros membros

## Como Contribuir

### Reportando Bugs

Se você encontrou um bug, por favor abra uma issue com:

1. **Título claro e descritivo**
2. **Passos para reproduzir** o problema
3. **Comportamento esperado** vs **comportamento atual**
4. **Screenshots** (se aplicável)
5. **Ambiente** (navegador, sistema operacional, versão do Node.js)

### Sugerindo Melhorias

Para sugerir uma nova funcionalidade:

1. **Verifique se já não existe** uma issue similar
2. **Descreva a funcionalidade** em detalhes
3. **Explique por que seria útil** para a comunidade
4. **Proponha uma implementação** (opcional)

### Pull Requests

#### Antes de Começar

1. **Fork** o repositório
2. **Clone** seu fork localmente
3. **Crie uma branch** a partir de `main`:
   ```bash
   git checkout -b feature/minha-feature
   ```

#### Durante o Desenvolvimento

1. **Siga o estilo de código** existente (TypeScript + ESLint)
2. **Escreva testes** para novas funcionalidades
3. **Documente** mudanças significativas
4. **Commits atômicos** com mensagens descritivas:
   ```
   feat: adiciona filtro por data nas notícias
   fix: corrige erro ao salvar notícia sem imagem
   docs: atualiza README com instruções de deploy
   ```

#### Enviando o Pull Request

1. **Push** para seu fork:
   ```bash
   git push origin feature/minha-feature
   ```
2. **Abra um Pull Request** no GitHub
3. **Preencha o template** com todas as informações
4. **Aguarde review** - responderemos em até 48 horas

### Padrões de Código

#### TypeScript

- Use tipos explícitos sempre que possível
- Evite `any` - prefira `unknown` quando necessário
- Documente funções complexas com JSDoc

```typescript
/**
 * Busca notícias em múltiplas fontes
 * @param keywords - Array de palavras-chave para busca
 * @param sources - Fontes a serem consultadas
 * @returns Array de notícias encontradas
 */
async function searchMultipleSources(
  keywords: string[],
  sources: NewsSource[]
): Promise<NewsItem[]> {
  // ...
}
```

#### React

- Use hooks funcionais (não classes)
- Extraia lógica complexa em custom hooks
- Mantenha componentes pequenos e focados

```typescript
// ✅ Bom
function NewsCard({ news }: { news: News }) {
  const { title, summary } = news;
  return <Card>...</Card>;
}

// ❌ Evite
function NewsCard(props: any) {
  return <Card>{props.news.title}</Card>;
}
```

#### CSS / Tailwind

- Use classes utilitárias do Tailwind
- Evite CSS customizado quando possível
- Mantenha consistência com design tokens

```tsx
// ✅ Bom
<div className="flex items-center gap-4 p-6 bg-card rounded-lg">

// ❌ Evite
<div style={{ display: 'flex', padding: '24px' }}>
```

### Estrutura de Commits

Seguimos o padrão [Conventional Commits](https://www.conventionalcommits.org/):

- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação (não afeta código)
- `refactor`: Refatoração
- `test`: Testes
- `chore`: Manutenção

Exemplos:
```
feat(aggregator): adiciona suporte para Instagram
fix(auth): corrige erro de sessão expirada
docs(readme): atualiza instruções de instalação
```

### Testes

Antes de enviar um PR, certifique-se de que:

- [ ] Todos os testes existentes passam
- [ ] Novos testes foram adicionados (se aplicável)
- [ ] O código compila sem erros TypeScript
- [ ] O build de produção funciona

```bash
# Executar testes
pnpm test

# Verificar TypeScript
pnpm type-check

# Build de produção
pnpm build
```

## Áreas que Precisam de Ajuda

Estamos especialmente interessados em contribuições nas seguintes áreas:

### 🎨 Design e UX
- Melhorias de acessibilidade (WCAG 2.1)
- Design responsivo para dispositivos móveis
- Animações e micro-interações

### 🔧 Funcionalidades
- Integração com mais fontes de notícias
- Sistema de notificações por email
- Dashboard de métricas e analytics
- Exportação de relatórios (PDF, Excel)

### 📝 Documentação
- Tradução para inglês
- Tutoriais em vídeo
- Guias de uso para administradores

### 🐛 Bugs Conhecidos
- Veja a lista de issues com label `good first issue`

## Processo de Review

1. **Revisão automática**: GitHub Actions executa testes e linting
2. **Revisão de código**: Mantenedor revisa mudanças
3. **Feedback**: Solicitação de alterações (se necessário)
4. **Aprovação**: Merge para `main`
5. **Deploy**: Automático após merge

## Comunidade

- **Discord**: [Link para servidor Discord] (em breve)
- **Email**: jardimcapelaconselhogestor@gmail.com
- **Reuniões**: Primeira terça-feira de cada mês às 19h (online)

## Reconhecimento

Todos os contribuidores serão reconhecidos:

- Nome listado no README
- Badge de contribuidor no GitHub
- Menção em releases notes

## Dúvidas?

Se tiver qualquer dúvida, sinta-se à vontade para:

- Abrir uma issue com a label `question`
- Enviar email para jardimcapelaconselhogestor@gmail.com
- Comentar em um PR ou issue existente

---

**Obrigado por contribuir com a comunidade do Jardim Capela! 🌟**
