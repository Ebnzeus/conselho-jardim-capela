import { SearchResult } from "./newsAggregator";

/**
 * Integração com NewsAPI.org
 * Documentação: https://newsapi.org/docs/endpoints/everything
 * 
 * Plano gratuito:
 * - 100 requisições por dia
 * - Artigos de até 1 mês atrás
 * - Requer atribuição da fonte
 */

const NEWSAPI_BASE_URL = "https://newsapi.org/v2/everything";

interface NewsAPIArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string;
}

interface NewsAPIResponse {
  status: string;
  totalResults: number;
  articles: NewsAPIArticle[];
}

/**
 * Busca notícias no NewsAPI.org
 * @param keywords Array de palavras-chave
 * @param apiKey Chave de API do NewsAPI.org
 * @returns Array de resultados de busca
 */
export async function searchNewsAPI(
  keywords: string[],
  apiKey?: string
): Promise<SearchResult[]> {
  // Se não houver API key, retornar vazio (não é erro)
  if (!apiKey) {
    console.log("[NewsAPI] No API key provided, skipping");
    return [];
  }

  try {
    // Construir query combinando keywords com OR
    const query = keywords.join(" OR ");
    
    // Calcular data de 30 dias atrás (limite do plano gratuito)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const fromDate = thirtyDaysAgo.toISOString().split("T")[0];

    // Construir URL com parâmetros
    const params = new URLSearchParams({
      q: query,
      language: "pt", // Português
      sortBy: "publishedAt", // Mais recentes primeiro
      pageSize: "20", // Máximo de resultados
      from: fromDate,
      apiKey: apiKey,
    });

    const url = `${NEWSAPI_BASE_URL}?${params.toString()}`;
    
    console.log(`[NewsAPI] Searching for: ${query}`);

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ConselhoJardimCapela/1.0)",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[NewsAPI] HTTP ${response.status}: ${errorText}`);
      
      // Se for erro de rate limit, não logar como erro crítico
      if (response.status === 429) {
        console.log("[NewsAPI] Rate limit reached, skipping");
        return [];
      }
      
      throw new Error(`NewsAPI returned ${response.status}: ${errorText}`);
    }

    const data: NewsAPIResponse = await response.json();

    if (data.status !== "ok") {
      console.error(`[NewsAPI] API returned error status: ${data.status}`);
      return [];
    }

    console.log(`[NewsAPI] Found ${data.totalResults} total results, returning ${data.articles.length}`);

    // Converter para formato padrão SearchResult
    const results: SearchResult[] = data.articles
      .filter((article) => article.title && article.url) // Filtrar artigos sem título ou URL
      .map((article) => ({
        title: article.title,
        snippet: article.description || article.content || "",
        url: article.url,
        source: article.source.name || "NewsAPI",
        publishedDate: article.publishedAt,
      }));

    return results;
  } catch (error: any) {
    console.error("[NewsAPI] Error:", error.message);
    
    // Não propagar erro, apenas retornar vazio (fallback)
    return [];
  }
}

/**
 * Testa se a API key do NewsAPI.org é válida
 * @param apiKey Chave de API
 * @returns true se válida, false caso contrário
 */
export async function testNewsAPIKey(apiKey: string): Promise<boolean> {
  try {
    const url = `${NEWSAPI_BASE_URL}?q=test&pageSize=1&apiKey=${apiKey}`;
    
    const response = await fetch(url);
    const data: NewsAPIResponse = await response.json();
    
    return data.status === "ok";
  } catch (error) {
    return false;
  }
}
