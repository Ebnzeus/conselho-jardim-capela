import { invokeLLM } from "./_core/llm";

/**
 * Remove tags HTML e decodifica entidades
 */
function cleanHtml(text: string): string {
  if (!text) return "";
  
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1") // Remove CDATA
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "") // Remove scripts
    .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, "") // Remove styles
    .replace(/<[^>]+>/g, "") // Remove TODAS as tags HTML
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, " ") // Remove espaços múltiplos
    .trim();
}
import crypto from "crypto";
import { searchMultipleSources } from "./newsMultiSource";

/**
 * Sistema de agregação automática de notícias sobre o Jardim Capela
 * Busca notícias em múltiplas fontes e processa com IA
 */

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  publishedDate?: string;
}

export interface ProcessedNews {
  title: string;
  summary: string;
  content?: string; // Opcional para evitar erro de tamanho
  sourceUrl: string;
  sourceName: string;
  author?: string;
  imageUrl?: string;
  relevanceScore: number;
  publishedAt?: Date;
  contentHash: string;
}

/**
 * Gera hash do conteúdo para detectar duplicatas
 */
function generateContentHash(title: string, url: string): string {
  return crypto
    .createHash("sha256")
    .update(`${title}${url}`)
    .digest("hex");
}

/**
 * Busca notícias reais usando a API de busca do Manus
 */
export async function searchNews(keywords: string[]): Promise<SearchResult[]> {
  console.log(`[News Aggregator] Searching for keywords: ${keywords.join(", ")}`);
  
  // Usar busca multi-source (Google News + YouTube + Reddit) com deduplicação
  const multiResult = await searchMultipleSources(keywords, true);
  
  console.log(`[News Aggregator] Found ${multiResult.totalAfterDedup} unique articles from ${multiResult.totalFound} total`);
  return multiResult.results;
}

/**
 * Processa resultados de busca com IA para extrair informações relevantes
 */
export async function processSearchResults(
  results: SearchResult[],
  topic: string
): Promise<ProcessedNews[]> {
  if (results.length === 0) {
    return [];
  }

  const processedNews: ProcessedNews[] = [];

  for (const result of results) {
    try {
      // Usar IA para processar e extrair informações
      const prompt = `Analise esta notícia e extraia as informações em formato JSON:

Título: ${result.title}
Resumo: ${result.snippet}
URL: ${result.url}
Fonte: ${result.source}

Extraia:
1. Um título limpo e objetivo
2. Um resumo em português de 2-3 frases
3. O conteúdo principal (se disponível no snippet)
4. Nome do autor (se mencionado)
5. Score de relevância (0-100) para o tema "${topic}"
6. Data de publicação (se mencionada)

Responda APENAS com JSON válido no formato:
{
  "title": "string",
  "summary": "string",
  "content": "string",
  "author": "string ou null",
  "relevanceScore": number,
  "publishedDate": "YYYY-MM-DD ou null"
}`;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "Você é um assistente especializado em análise de notícias. Sempre responda com JSON válido.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "news_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                title: { type: "string" },
                summary: { type: "string" },
                content: { type: "string" },
                author: { type: ["string", "null"] },
                relevanceScore: { type: "number" },
                publishedDate: { type: ["string", "null"] },
              },
              required: ["title", "summary", "content", "relevanceScore"],
              additionalProperties: false,
            },
          },
        },
      });

      // Verificar se a resposta é válida
      if (!response.choices || response.choices.length === 0) {
        console.error('[News Aggregator] Empty response from LLM');
        continue;
      }
      
      const content = response.choices[0].message.content;
      if (typeof content !== 'string') {
        console.error('[News Aggregator] Invalid response format');
        continue;
      }
      const analysis = JSON.parse(content);

      // Filtrar apenas notícias relevantes (score >= 50)
      if (analysis.relevanceScore >= 50) {
        processedNews.push({
          title: cleanHtml(analysis.title),
          summary: cleanHtml(analysis.summary),
          // Não salvar content para evitar erro de tamanho
          sourceUrl: result.url,
          sourceName: result.source,
          author: analysis.author || undefined,
          relevanceScore: analysis.relevanceScore,
          publishedAt: analysis.publishedDate ? new Date(analysis.publishedDate) : undefined,
          contentHash: generateContentHash(result.title, result.url),
        });
      }
    } catch (error: any) {
      console.error(`[News Aggregator] Error processing result:`, error);
      
      // Fallback: se IA falhar (rate limit), salvar notícia com dados básicos
      if (error.message?.includes('rate limit')) {
        console.log('[News Aggregator] Rate limit hit, using fallback without AI');
        processedNews.push({
          title: cleanHtml(result.title),
          summary: cleanHtml(result.snippet || 'Sem resumo disponível'),
          // Não salvar content para evitar erro de tamanho
          sourceUrl: result.url,
          sourceName: result.source,
          relevanceScore: 60, // Score padrão moderado
          publishedAt: result.publishedDate ? new Date(result.publishedDate) : undefined,
          contentHash: generateContentHash(result.title, result.url),
        });
      }
    }
  }

  return processedNews;
}

/**
 * Agrega notícias para um tópico específico
 */
export async function aggregateNewsForTopic(
  topicName: string,
  keywords: string[]
): Promise<ProcessedNews[]> {
  console.log(`[News Aggregator] Starting aggregation for topic: ${topicName}`);
  
  const startTime = Date.now();

  try {
    // 1. Buscar notícias
    const searchResults = await searchNews(keywords);
    console.log(`[News Aggregator] Found ${searchResults.length} results`);

    // 2. Processar com IA
    const processedNews = await processSearchResults(searchResults, topicName);
    console.log(`[News Aggregator] Processed ${processedNews.length} relevant news`);

    const executionTime = Math.floor((Date.now() - startTime) / 1000);
    console.log(`[News Aggregator] Completed in ${executionTime}s`);

    return processedNews;
  } catch (error) {
    console.error(`[News Aggregator] Error in aggregation:`, error);
    throw error;
  }
}

/**
 * Executa o agregador de notícias
 * Busca notícias para todos os temas ativos (ou um tema específico) e salva no banco
 */
export async function runNewsAggregator(topicId?: number) {
  const { getActiveNewsTopics, createAggregatedNews, createAggregatorLog } = await import("./db");
  
  const startTime = Date.now();
  let totalFound = 0;
  let totalAdded = 0;
  const errors: string[] = [];

  try {
    // Buscar temas ativos
    const topics = await getActiveNewsTopics();
    const topicsToProcess = topicId 
      ? topics.filter((t: any) => t.id === topicId)
      : topics;

    if (topicsToProcess.length === 0) {
      const message = topicId 
        ? `Tema com ID ${topicId} não encontrado ou inativo`
        : "Nenhum tema ativo encontrado";
      
      await createAggregatorLog({
        status: "error",
        newsFound: 0,
        newsAdded: 0,
        executionTime: 0,
        errorMessage: message,
      });

      return {
        success: false,
        message,
        newsFound: 0,
        newsAdded: 0,
      };
    }

    // Processar cada tema
    for (const topic of topicsToProcess) {
      try {
        console.log(`[Aggregator] Processing topic: ${topic.name}`);
        
        // Parse keywords (pode ser JSON array ou string separada por vírgula)
        let keywords: string[];
        try {
          keywords = JSON.parse(topic.keywords);
        } catch {
          keywords = topic.keywords.split(",").map((k: string) => k.trim());
        }
        const newsItems = await aggregateNewsForTopic(topic.name, keywords);
        
        totalFound += newsItems.length;

        // Salvar notícias no banco
        for (const news of newsItems) {
          try {
            await createAggregatedNews({
              topicId: topic.id,
              title: news.title,
              summary: news.summary,
              content: news.content,
              sourceUrl: news.sourceUrl,
              sourceName: news.sourceName,
              author: news.author,
              imageUrl: news.imageUrl,
              relevanceScore: news.relevanceScore,
              publishedAt: news.publishedAt,
              contentHash: news.contentHash,
              approved: false, // Requer aprovação manual
            });
            totalAdded++;
          } catch (error: any) {
            // Ignorar duplicatas (constraint violation)
            if (!error.message?.includes("Duplicate entry")) {
              console.error(`[Aggregator] Error saving news:`, error);
              errors.push(`Error saving "${news.title}": ${error.message}`);
            }
          }
        }
      } catch (error: any) {
        console.error(`[Aggregator] Error processing topic ${topic.name}:`, error);
        errors.push(`Topic "${topic.name}": ${error.message}`);
      }
    }

    const executionTime = Math.floor((Date.now() - startTime) / 1000);

    // Registrar log
    await createAggregatorLog({
      status: errors.length > 0 ? "partial" : "success",
      newsFound: totalFound,
      newsAdded: totalAdded,
      executionTime,
      errorMessage: errors.length > 0 ? errors.join("; ") : undefined,
    });

    return {
      success: true,
      message: `Agregador executado com sucesso. ${totalAdded} notícias adicionadas de ${totalFound} encontradas.`,
      newsFound: totalFound,
      newsAdded: totalAdded,
      executionTime,
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (error: any) {
    const executionTime = Math.floor((Date.now() - startTime) / 1000);
    
    await createAggregatorLog({
      status: "error",
      newsFound: totalFound,
      newsAdded: totalAdded,
      executionTime,
      errorMessage: error.message,
    });

    return {
      success: false,
      message: `Erro ao executar agregador: ${error.message}`,
      newsFound: totalFound,
      newsAdded: totalAdded,
    };
  }
}
