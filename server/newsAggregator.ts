import { invokeLLM } from "./_core/llm";
import crypto from "crypto";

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
  content: string;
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
 * Busca notícias usando a API de busca do Manus
 * Simula chamada - na implementação real usaria a API de busca
 */
export async function searchNews(keywords: string[]): Promise<SearchResult[]> {
  // TODO: Implementar busca real usando API do Manus
  // Por enquanto, retorna array vazio para estrutura
  console.log(`[News Aggregator] Searching for keywords: ${keywords.join(", ")}`);
  return [];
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

      const content = response.choices[0].message.content;
      if (typeof content !== 'string') {
        console.error('[News Aggregator] Invalid response format');
        continue;
      }
      const analysis = JSON.parse(content);

      // Filtrar apenas notícias relevantes (score >= 50)
      if (analysis.relevanceScore >= 50) {
        processedNews.push({
          title: analysis.title,
          summary: analysis.summary,
          content: analysis.content,
          sourceUrl: result.url,
          sourceName: result.source,
          author: analysis.author || undefined,
          relevanceScore: analysis.relevanceScore,
          publishedAt: analysis.publishedDate ? new Date(analysis.publishedDate) : undefined,
          contentHash: generateContentHash(result.title, result.url),
        });
      }
    } catch (error) {
      console.error(`[News Aggregator] Error processing result:`, error);
      // Continua processando outros resultados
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
