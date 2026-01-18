import { SearchResult } from "./newsAggregator";

/**
 * Web scraper para portal da Prefeitura de São Paulo
 * Busca notícias e comunicados oficiais relacionados ao Jardim Capela
 */

const PREFEITURA_NEWS_URL = "https://www.capital.sp.gov.br/noticia";
const PREFEITURA_SEARCH_URL = "https://www.capital.sp.gov.br/web/guest/busca";

/**
 * Busca notícias no portal da Prefeitura de SP
 * @param keywords Array de palavras-chave
 * @returns Array de resultados de busca
 */
export async function scrapePrefeituraSP(keywords: string[]): Promise<SearchResult[]> {
  try {
    // Construir query combinando keywords
    const query = keywords.join(" ");
    const searchUrl = `${PREFEITURA_SEARCH_URL}?q=${encodeURIComponent(query)}`;
    
    console.log(`[Prefeitura Scraper] Searching for: ${query}`);

    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      console.error(`[Prefeitura Scraper] HTTP ${response.status}`);
      return [];
    }

    const html = await response.text();
    
    const results: SearchResult[] = [];
    
    // Padrão para extrair links de notícias da Prefeitura
    const linkPattern = /<a[^>]+href="(https:\/\/www\.capital\.sp\.gov\.br\/noticia\/[^"]+)"[^>]*>([^<]+)<\/a>/gi;
    let match;
    
    while ((match = linkPattern.exec(html)) !== null && results.length < 10) {
      const url = match[1];
      const title = match[2].trim();
      
      results.push({
        title: title,
        snippet: "", // Precisaria de parsing mais complexo
        url: url,
        source: "Prefeitura de São Paulo",
        publishedDate: undefined,
      });
    }
    
    console.log(`[Prefeitura Scraper] Found ${results.length} results`);
    return results;
    
  } catch (error: any) {
    console.error("[Prefeitura Scraper] Error:", error.message);
    return [];
  }
}

/**
 * Busca notícias específicas sobre M'Boi Mirim no portal da Prefeitura
 */
export async function scrapePrefeituraMBoiMirim(keywords: string[]): Promise<SearchResult[]> {
  try {
    // Adicionar "M'Boi Mirim" ou "Mboi Mirim" às keywords
    const enhancedKeywords = [...keywords, "M'Boi Mirim"];
    return await scrapePrefeituraSP(enhancedKeywords);
  } catch (error: any) {
    console.error("[Prefeitura Scraper] Error in M'Boi Mirim search:", error.message);
    return [];
  }
}

/**
 * Busca comunicados oficiais sobre obras e infraestrutura
 */
export async function scrapePrefeituraObras(keywords: string[]): Promise<SearchResult[]> {
  try {
    // Adicionar termos relacionados a obras
    const enhancedKeywords = [...keywords, "obras", "infraestrutura"];
    return await scrapePrefeituraSP(enhancedKeywords);
  } catch (error: any) {
    console.error("[Prefeitura Scraper] Error in Obras search:", error.message);
    return [];
  }
}
