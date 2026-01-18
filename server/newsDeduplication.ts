import { invokeLLM } from "./_core/llm";
import { SearchResult } from "./newsAggregator";

/**
 * Sistema de deduplicação e enriquecimento de notícias com IA
 */

interface DeduplicatedNews {
  title: string;
  snippet: string;
  url: string;
  source: string;
  publishedDate?: string;
  category?: string;
  relevanceScore?: number;
  enrichedContent?: string;
  duplicateOf?: string; // URL da notícia original se for duplicata
}

/**
 * Deduplica notícias usando IA para detectar conteúdo similar
 * @param results Array de resultados de busca de múltiplas fontes
 * @returns Array de notícias únicas e enriquecidas
 */
export async function deduplicateAndEnrichNews(
  results: SearchResult[]
): Promise<DeduplicatedNews[]> {
  console.log(`[Deduplication] Processing ${results.length} results...`);
  
  if (results.length === 0) {
    return [];
  }
  
  try {
    // Preparar dados para a IA
    const newsData = results.map((r, idx) => ({
      id: idx,
      title: r.title,
      snippet: r.snippet,
      source: r.source,
      url: r.url,
      date: r.publishedDate,
    }));
    
    const prompt = `Você é um especialista em análise de notícias. Analise as seguintes notícias e identifique:
1. Quais notícias são duplicatas (mesmo evento/assunto de fontes diferentes)
2. Categoria de cada notícia (Infraestrutura, Segurança, Saúde, Educação, Transporte, Meio Ambiente, Política, Outros)
3. Score de relevância (0-100) baseado em quão importante é para moradores do Jardim Capela
4. Conteúdo enriquecido (resumo de 2-3 frases do que a notícia trata)

Notícias:
${JSON.stringify(newsData, null, 2)}

Responda APENAS com um JSON array no formato:
[
  {
    "id": 0,
    "isDuplicate": false,
    "duplicateOfId": null,
    "category": "Infraestrutura",
    "relevanceScore": 85,
    "enrichedContent": "Resumo da notícia..."
  },
  ...
]`;
    
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "Você é um analista de notícias especializado." },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "news_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              results: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "integer" },
                    isDuplicate: { type: "boolean" },
                    duplicateOfId: { type: ["integer", "null"] },
                    category: { type: "string" },
                    relevanceScore: { type: "integer" },
                    enrichedContent: { type: "string" },
                  },
                  required: ["id", "isDuplicate", "category", "relevanceScore", "enrichedContent"],
                  additionalProperties: false,
                },
              },
            },
            required: ["results"],
            additionalProperties: false,
          },
        },
      },
    });
    
    if (!response.choices || response.choices.length === 0) {
      console.error("[Deduplication] Empty response from LLM");
      return results.map(r => ({ ...r }));
    }
    
    const content = response.choices[0].message.content;
    if (!content) {
      console.error("[Deduplication] No content in LLM response");
      return results.map(r => ({ ...r }));
    }
    
    const analysis = JSON.parse(typeof content === 'string' ? content : JSON.stringify(content));
    
    if (!analysis.results || !Array.isArray(analysis.results)) {
      console.error("[Deduplication] Invalid analysis format");
      return results.map(r => ({ ...r }));
    }
    
    // Filtrar duplicatas e enriquecer notícias
    const deduplicated: DeduplicatedNews[] = [];
    
    for (const item of analysis.results) {
      if (item.isDuplicate) {
        console.log(`[Deduplication] Skipping duplicate: ${results[item.id].title}`);
        continue;
      }
      
      const original = results[item.id];
      deduplicated.push({
        ...original,
        category: item.category,
        relevanceScore: item.relevanceScore,
        enrichedContent: item.enrichedContent,
      });
    }
    
    console.log(`[Deduplication] Kept ${deduplicated.length} unique news out of ${results.length}`);
    
    return deduplicated;
  } catch (error) {
    console.error("[Deduplication] Error:", error);
    // Em caso de erro, retornar todas as notícias sem processamento
    return results.map(r => ({ ...r }));
  }
}

/**
 * Filtra notícias por score de relevância mínimo
 */
export function filterByRelevance(
  news: DeduplicatedNews[],
  minScore: number = 50
): DeduplicatedNews[] {
  return news.filter(n => !n.relevanceScore || n.relevanceScore >= minScore);
}
