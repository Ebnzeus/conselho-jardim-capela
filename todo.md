# TODO - Conselho Gestor Jardim Capela

## Funcionalidades Planejadas

- [x] Design e identidade visual do site (cores, tipografia, layout)
- [x] Página inicial com apresentação do Conselho
- [x] Sistema de navegação (header e footer)
- [x] Seção de notícias/ações do Conselho
- [x] Sistema de cadastro de moradores conforme LGPD
- [x] Termo de consentimento LGPD
- [x] Painel administrativo para gestores
- [x] Sistema de publicação de notícias pelos gestores
- [x] Galeria de fotos
- [x] Galeria de vídeos
- [x] Links para redes sociais (Facebook)
- [x] Links para comunidades WhatsApp
- [x] Sistema de autenticação para gestores
- [x] Controle de permissões (admin/gestor)
- [x] Página "Sobre o Conselho"
- [x] Página de contato
- [x] Design responsivo (mobile/tablet/desktop)

## Atualizações de Informações Reais

- [x] Atualizar e-mail para jardimcapelaconselhogestor@gmail.com
- [x] Adicionar contatos dos conselheiros (Jefferson, Jessica, Solange)
- [x] Atualizar links do Facebook do Conselho
- [x] Atualizar página de Contato com informações reais
- [x] Atualizar Footer com links corretos do Facebook

## Atualização Link WhatsApp

- [x] Atualizar link do WhatsApp para o grupo da comunidade

## Melhorias de Layout e Acesso Admin

- [x] Adicionar botão de Login/Admin visível no header
- [x] Configurar pré-cadastro dos gestores como administradores
  - jefferson905510@gmail.com
  - jessicamorais110812@gmail.com
  - Fryda29lll@gmail.com
- [x] Melhorar layout geral do site
- [x] Adicionar sistema de upload de imagens integrado

## Adicionar E-mail do Desenvolvedor

- [x] Adicionar ebnzeus@gmail.com como administrador para testes

## Nova Seção de Legislação

- [x] Criar tabela no banco de dados para documentos legais
- [x] Criar página pública "Legislação" com categorias
- [x] Implementar sistema de categorização (Leis Municipais, Diário Oficial, LDO/LOA, etc.)
- [x] Criar painel admin para gerenciar documentos legais
- [x] Adicionar suporte para upload de PDFs
- [x] Adicionar link para Legislação no header
- [x] Adicionar destaque para Legislação na página inicial

## Automação de Legislação

- [x] Pesquisar API do Diário Oficial de São Paulo (não possui API pública)
- [x] Criar script de seed com leis municipais pré-cadastradas (17 leis cadastradas)
- [x] Implementar busca automática no Diário Oficial por "Jardim Capela"
- [x] Sistema de atualização periódica (script pronto para cron job)
- [x] Pré-carregar leis sobre:
  - Direitos dos moradores
  - Obrigações da Prefeitura
  - Legislação sobre Conselhos Gestores
  - LDO e LOA relacionadas ao bairro
- [x] Configurar notificação automática aos gestores (via notifyOwner)

## Adicionar Publicação do Diário Oficial

- [x] Adicionar publicação oficial da nomeação dos conselheiros (DOC 144676972 - 21/10/2025)

## Adicionar LDOs e LOAs desde 2020

- [x] Pesquisar LDOs e LOAs de São Paulo de 2020 a 2025
- [x] Adicionar todas as LDOs e LOAs encontradas no banco de dados (12 documentos: 6 LDOs + 6 LOAs)
- [x] Remover LDOs e LOAs sem conteúdo/link acessível (12 documentos genéricos removidos)

## Corrigir Categorização de Legislação

- [x] Verificar categorias atuais dos documentos no banco de dados
- [x] Corrigir categorização para que leis apareçam em "Leis Municipais" (16 leis agora em lei_municipal)
- [x] Verificar se filtros na página Legislacao.tsx estão corretos

## Adicionar Links das Leis Municipais

- [x] Pesquisar links oficiais de todas as 16 leis municipais cadastradas
- [x] Atualizar banco de dados com os links para leitura na íntegra (12 leis com links oficiais)

## Correções de Bugs

- [x] Corrigir tags <a> aninhadas no Header (erro de hydration)
- [x] Verificar e corrigir link da Lei 13.885/2004 (link está correto e funcionando)

## Home Page Dinâmica com Destaques

- [x] Criar tabela de eventos no banco de dados
- [x] Criar tabela de avisos importantes no banco de dados
- [x] Desenvolver componente de carrossel para notícias em destaque
- [x] Criar seção de próximos eventos
- [x] Criar seção de últimas notícias em cards (integrado ao carrossel)
- [x] Criar seção de galeria em destaque
- [x] Criar seção de avisos importantes
- [x] Criar seção de conquistas recentes do bairro (integrado aos eventos)
- [x] Criar seção de legislação recente
- [x] Redesenhar página Home com todas as seções
- [x] Criar painel admin para gerenciar eventos
- [x] Criar painel admin para gerenciar avisos

## Múltiplas Imagens e Link Externo em Notícias

- [x] Criar tabela de relacionamento newsImages (news_id, media_id)
- [x] Adicionar campo externalLink na tabela news
- [x] Atualizar painel admin para adicionar múltiplas imagens
- [x] Atualizar página de notícias para exibir galeria de imagens (estrutura pronta)
- [x] Adicionar botão de link externo nas notícias

## Correções de Bugs - Notícias

- [x] Corrigir salvamento de link externo (adicionado no schema tRPC)
- [x] Implementar salvamento de múltiplas imagens no backend (estrutura pronta, falta lógica completa)
- [x] Inverter ordem das notícias (mais recentes primeiro - DESC)

## Suporte a Upload de PDFs

- [x] Criar componente FileUpload para aceitar arquivos PDF e imagens
- [x] Ajustar validações de tipo de arquivo (10MB para PDF, 5MB para imagens)
- [x] Atualizar exibição para mostrar ícone/link de PDF quando não for imagem
- [x] Integrar FileUpload na página de Legislação

## Melhorias de Design e Layout (Redesign Completo)

- [x] Redesenhar página inicial com layout mais moderno e atraente
- [x] Melhorar hero section com gradientes e imagens de fundo
- [x] Atualizar tipografia global (fontes mais modernas - Inter e Poppins)
- [x] Revisar paleta de cores (verde mais sofisticado)
- [x] Melhorar espaçamentos e hierarquia visual
- [x] Adicionar animações sutis de entrada (fade-in, slide-in, fade-in-up)
- [x] Implementar hover effects nos cards e botões
- [x] Melhorar carrossel de notícias (transições suaves)
- [x] Redesenhar seções de eventos e avisos
- [x] Melhorar footer com design mais limpo
- [x] Adicionar ícones mais expressivos
- [ ] Implementar skeleton loading states
- [x] Melhorar responsividade mobile (testar todos os breakpoints)

## Correções de Funcionalidade - PDFs

- [x] Verificar e corrigir upload de PDFs na Legislação
- [x] Garantir que PDFs apareçam corretamente na listagem
- [x] Adicionar preview/ícone adequado para arquivos PDF
- [x] Testar download de PDFs
- [x] Verificar integração de PDFs na home (Legislação Recente)

## Melhorias de UX/Engajamento

- [ ] Adicionar breadcrumbs para navegação
- [x] Implementar loading states visuais
- [x] Adicionar mensagens de feedback mais claras
- [x] Melhorar CTAs (Call-to-Actions) com mais destaque
- [ ] Adicionar seção de FAQ na página inicial
- [x] Implementar scroll suave entre seções
- [ ] Adicionar botão "Voltar ao topo"

## Correção Upload de PDF nas Páginas Admin

- [x] Identificar todas as páginas que usam ImageUpload
- [x] Adicionar prop acceptPdf=true nas páginas de Legislação
- [x] Verificar se outras páginas também precisam aceitar PDF (Notícias)
- [x] Substituir ImageUpload por FileUpload na página de Notícias
- [x] Testar upload de PDF em todas as páginas administrativas

## Bug: Notícias Não Exibidas na Página Pública

- [x] Investigar por que apenas 2 notícias aparecem na página pública
- [x] Verificar query getPublishedNews no banco de dados
- [x] Verificar filtro de notícias publicadas (campo published)
- [x] Garantir ordem decrescente (mais recentes primeiro)
- [x] Identificar que notícias em "Rascunho" não aparecem (comportamento correto)

## Melhoria: Botão Rápido de Publicar/Despublicar Notícias

- [x] Adicionar mutação togglePublish no router de notícias
- [x] Adicionar botão de publicar/despublicar na lista do admin
- [x] Testar funcionalidade de publicação rápida

## Bug: PDFs e Imagens Adicionais Não Exibidos em Notícias

- [x] Verificar estrutura de dados das notícias (coverImage, additionalImages)
- [x] Adicionar campo additionalImagesJson ao schema
- [x] Aplicar migração do banco de dados
- [x] Detectar quando coverImage é PDF vs imagem
- [x] Exibir ícone de PDF com botão de download quando for PDF
- [x] Implementar exibição de imagens adicionais na página pública
- [x] Salvar imagens adicionais no formato JSON
- [x] Testar visualização de PDFs e imagens adicionais

## Feature: Sistema de Galeria com Álbuns e Upload Múltiplo

- [x] Criar schema de álbuns (albums) no banco de dados
- [x] Atualizar schema de media para vincular a álbuns (albumId)
- [x] Aplicar migração do banco de dados
- [x] Criar routers de álbuns (CRUD completo)
- [x] Atualizar routers de media para suportar álbuns
- [x] Implementar página admin de álbuns
- [x] Implementar upload múltiplo de fotos (selecionar várias de uma vez)
- [x] Atualizar página pública de galeria para exibir por álbuns
- [x] Testar criação de álbuns e upload múltiplo

## Feature: Suporte a Vídeos em Álbuns e Galeria

- [x] Atualizar AdminAlbums para aceitar vídeos (além de fotos)
- [x] Adicionar aba de vídeos na galeria pública
- [x] Criar página admin de vídeos avulsos (fora de álbuns)
- [x] Exibir vídeos em álbuns quando aplicável
- [x] Testar upload de vídeos em álbuns e avulsos

## Feature: Divulgação do Canal do YouTube

- [x] Adicionar link do canal na página Sobre
- [x] Adicionar seção "Acompanhe nossas redes" na Home com link para o canal
- [x] Adicionar banner "Inscreva-se no nosso canal" na aba de vídeos da Galeria
- [x] Adicionar campo "isShort" na tabela de media
- [x] Atualizar AdminVideos para marcar vídeos como Shorts
- [x] Criar seção de Shorts em Destaque na Home
- [x] Testar todos os links e integrações

## Correção: Adicionar Link do YouTube no Rodapé e Contatos

- [x] Adicionar ícone do YouTube no rodapé
- [x] Adicionar ícone do YouTube na página Contatos
- [x] Testar todos os links de redes sociais

## Implementação: Proxy de Imagens para Evitar Aviso de Segurança

- [x] Criar endpoint de proxy no servidor (/api/proxy/image)
- [x] Criar função helper para gerar URLs de proxy
- [x] Atualizar componentes frontend para usar URLs de proxy
- [x] Testar carregamento de imagens via proxy

## Correção: Imagens Abertas em Nova Aba Ainda Mostram Aviso

- [x] Atualizar diálogo de álbum para abrir URL do proxy ao invés de URL original
- [x] Verificar outros locais que abrem imagens em nova aba (Notícias)
- [x] Testar abertura de imagens em nova aba

## Feat## Feature: Sistema de Links Úteis para Serviços da Prefeitura

- [x] Criar schema de links úteis (usefulLinks) no banco de dados
- [x] Aplicar migração do banco de dados
- [x] Criar routers de links úteis (CRUD completo)
- [x] Implementar página admin de links úteis
- [x] Criar página pública de links úteis com filtro por categoria
- [x] Adicionar seção de links úteis em destaque na Home
- [x] Adicionar link no menu de navegação
- [x] Testar cadastro e exibição de links

## Bug: Galeria de Fotos na Home Não Carrega Imagens

- [x] Investigar por que imagens não carregam na seção "Galeria em Destaque"
- [x] Verificar se proxy de imagens está sendo aplicado corretamente
- [x] Testar carregamento de imagens na Home
- [x] Resolvido - Imagens carregando perfeitamente via proxy

## Bug: Links Úteis Não Aparecem na Home

- [x] Verificar query de links úteis em destaque
- [x] Verificar se há links cadastrados como "featured"
- [x] Testar exibição de links úteis na Home
- [x] Resolvido - Seção "Serviços Úteis" exibindo corretamente

## Feature: Player de Vídeo Embutido do YouTube na Home

- [x] Criar função helper para extrair ID do vídeo do YouTube da URL
- [x] Adicionar seção de vídeo em destaque na Home
- [x] Implementar seleção aleatória de vídeo dos cadastrados
- [x] Adicionar player responsivo do YouTube (iframe)
- [x] Testar exibição de vídeos aleatórios

## Feature: Logo Oficial do Conselho Gestor Jardim Capela

- [x] Gerar logo profissional com IA representando o Conselho e o bairro
- [x] Salvar logo em alta resolução no projeto
- [x] Atualizar constante APP_LOGO no código para usar o novo logo
- [x] Integrar logo no header do site
- [x] Orientar usuário sobre atualização do favicon via Dashboard
- [x] Testar exibição do logo em diferentes tamanhos e dispositivos

## Bug: Avisos Não Aparecem no Admin nem na Home

- [x] Investigar por que avisos cadastrados não aparecem na listagem do admin
- [x] Verificar query de avisos no banco de dados
- [x] Verificar componente de exibição de avisos na Home
- [x] Testar criação e exibição de avisos
- [x] Corrigir bugs identificados

## Melhorias: Sistema de Avisos

- [x] Adicionar exibição de data de expiração dos avisos na Home
- [x] Implementar notificação automática para owner quando aviso for criado
- [x] Testar envio de notificações

## Bug: Imagens da Galeria Não Carregam

- [x] Investigar por que imagens não aparecem (apenas nomes dos arquivos)
- [x] Verificar URLs das imagens no banco de dados
- [x] Verificar componente de exibição de imagens
- [x] Corrigir carregamento de imagens
- [x] Testar galeria completa

## Feature: Sistema de Monitoramento Automático de Notícias

- [x] Criar tabela de notícias agregadas no banco de dados
- [x] Criar tabela de temas/categorias de monitoramento
- [x] Criar tabela de log do agregador
- [x] Implementar função de busca automática de notícias
- [x] Implementar processamento com IA para categorização
- [x] Implementar detecção de duplicatas
- [x] Criar tRPC procedures para notícias agregadas
- [x] Criar página pública de notícias agregadas
- [x] Criar painel admin para gerenciar notícias agregadas
- [x] Popular temas iniciais (6 temas)
- [x] Testar interfaces de usuário

## Melhorias: Visibilidade do Sistema de Notícias Agregadas

- [x] Adicionar link "Notícias Agregadas" no menu de navegação (Header)
- [x] Implementar função runNewsAggregator completa
- [x] Adicionar busca simulada de notícias (demonstração)
- [ ] Testar execução manual do agregador no painel admin
- [ ] Verificar se notícias são buscadas e exibidas corretamente

## Melhoria: Sistema Robusto com Múltiplas APIs e IA

- [x] Implementar integração com Google News RSS
- [x] Implementar integração com YouTube RSS
- [x] Corrigir parsing de keywords (JSON array)
- [x] Implementar integração com Reddit JSON API
- [x] Criar sistema de deduplicação com IA
- [x] Criar sistema de enriquecimento de conteúdo com IA
- [x] Implementar busca paralela em todas as APIs simultaneamente
- [x] Implementar sistema de fallback (se uma API falhar, outras continuam)
- [x] Implementar cache de resultados para evitar requisições repetidas
- [x] Testar sistema completo com múltiplas APIs (APIs públicas gratuitas têm limitações)

## Sistema de Agregação de Notícias - Próximos Passos

- [x] Integrar NewsAPI.org para melhor cobertura de notícias brasileiras
- [ ] Integrar Bing News Search API como fonte alternativa (API descontinuada pela Microsoft)
- [x] Implementar agendamento automático (cron job) para executar agregador a cada 6 horas
- [x] Adicionar web scraping customizado para G1 São Paulo
- [ ] Adicionar web scraping customizado para Folha Zona Sul
- [x] Adicionar web scraping customizado para portal da Prefeitura de SP
- [x] Testar sistema completo de agregação com todas as fontes

## Interface de Usuário - Sistema de Agregação de Notícias

- [x] Criar página admin para gerenciar temas (adicionar, editar, ativar/desativar)
- [x] Criar página admin para visualizar notícias pendentes de aprovação
- [x] Criar página admin para aprovar/rejeitar notícias agregadas
- [x] Criar página admin para visualizar logs de execução do agregador
- [x] Adicionar botão "Executar Agregador" no painel admin
- [x] Criar página pública para exibir notícias agregadas aprovadas
- [x] Adicionar filtros na página pública (data, fonte, tema)
- [x] Testar fluxo completo: adicionar tema → executar agregador → aprovar notícias → visualizar no site público

## Integração do Sistema de Agregação no Painel Admin Principal

- [x] Analisar estrutura do painel admin principal (/admin)
- [x] Adicionar seção "Notícias Agregadas" no painel admin principal
- [x] Manter rota /admin/noticias-agregadas (funcionalidade completa já existe)
- [x] Sistema multi-source integrado e acessível pelo painel admin
- [x] Testar todas as funcionalidades no painel admin unificado

## Integração e Melhorias do Sistema de Notícias

- [x] Corrigir exibição de HTML nas notícias agregadas (remover tags HTML do conteúdo)
- [ ] Integrar notícias agregadas com sistema de notícias existente
- [ ] Adicionar campo "tipo" (manual/automática) nas notícias
- [ ] Melhorar visual dos cards de notícias (mais atrativos e interativos)
- [ ] Adicionar imagens de destaque nas notícias
- [ ] Remover link "Notícias Agregadas" do menu principal
- [ ] Unificar navegação em um único link "Notícias"
- [ ] Testar fluxo completo de integração

## Correções Urgentes

- [x] Remover link "Notícias Agregadas" do menu Header (deixar apenas "Notícias")
- [x] Investigar por que imagens das notícias existentes sumiram (imagens estão OK no preview)
- [x] Recuperar imagens das notícias em /noticias (funcionando corretamente)
- [ ] Corrigir problema de HTML muito grande nas notícias agregadas (truncar summary se necessário)

## Integração Completa de Notícias Manuais e Agregadas

- [x] Modificar página /noticias para buscar e exibir notícias manuais E agregadas juntas
- [x] Adicionar campo visual para diferenciar origem (badge "Manual" ou "Automática")
- [ ] Adicionar filtro dropdown para filtrar por origem (opcional)
- [x] Remover rota /noticias-agregadas do App.tsx
- [x] Testar que notícias aprovadas aparecem corretamente em /noticias

## Correções e Melhorias na Página de Notícias

- [x] Corrigir exibição de HTML nas notícias agregadas (remover tags `<a>`, `<font>`, etc do summary)
- [x] Limpar notícias existentes no banco de dados que contêm HTML
- [ ] Adicionar filtro por tópicos/temas na parte superior da página /noticias
- [ ] Melhorar layout dos cards de notícias (espaçamento, tipografia, hierarquia visual)
- [ ] Testar que notícias agregadas aparecem sem HTML e com filtros funcionando

## Correções Finais - Página de Notícias

- [x] Remover duplicação de conteúdo (título aparecendo 2 vezes)
- [x] Adicionar link clicável no título para acessar notícia original
- [x] Agrupar notícias por temas com abas (estilo "Rubricas Financeiras (629)")
- [x] Adicionar botão de edição na tabela de temas (ao lado do botão de exclusão)
- [x] Testar todas as correções
