import { SearchResult } from "./newsAggregator";

/**
 * Web scraper para G1 São Paulo
 * Busca notícias relacionadas ao Jardim Capela e região
 */

const G1_SEARCH_URL = "https://g1.globo.com/busca/";

/**
 * Busca notícias no G1 São Paulo
 * @param keywords Array de palavras-chave
 * @returns Array de resultados de busca
 */
export async function scrapeG1SaoPaulo(keywords: string[]): Promise<SearchResult[]> {
  try {
    // Construir query combinando keywords
    const query = keywords.join(" ");
    const searchUrl = `${G1_SEARCH_URL}?q=${encodeURIComponent(query)}&order=recent&species=notícias&from=0&size=20`;
    
    console.log(`[G1 Scraper] Searching for: ${query}`);

    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      console.error(`[G1 Scraper] HTTP ${response.status}`);
      return [];
    }

    const html = await response.text();
    
    // Parse HTML para extrair notícias
    // Nota: G1 usa estrutura complexa com JavaScript, pode ser necessário usar Puppeteer
    // Por enquanto, tentamos extrair com regex simples
    
    const results: SearchResult[] = [];
    
    // Padrão para extrair links de notícias do G1
    const linkPattern = /<a[^>]+href="(https:\/\/g1\.globo\.com\/[^"]+)"[^>]*>([^<]+)<\/a>/gi;
    let match;
    
    while ((match = linkPattern.exec(html)) !== null && results.length < 10) {
      const url = match[1];
      const title = match[2].trim();
      
      // Filtrar apenas notícias de São Paulo
      if (url.includes('/sp/') || url.includes('/sao-paulo/')) {
        results.push({
          title: title,
          snippet: "", // Precisaria de parsing mais complexo para extrair snippet
          url: url,
          source: "G1 São Paulo",
          publishedDate: undefined, // Precisaria de parsing mais complexo
        });
      }
    }
    
    console.log(`[G1 Scraper] Found ${results.length} results`);
    return results;
    
  } catch (error: any) {
    console.error("[G1 Scraper] Error:", error.message);
    return [];
  }
}

/**
 * Busca notícias específicas da Zona Sul de SP no G1
 */
export async function scrapeG1ZonaSul(keywords: string[]): Promise<SearchResult[]> {
  try {
    // Adicionar "zona sul" às keywords
    const enhancedKeywords = [...keywords, "zona sul"];
    return await scrapeG1SaoPaulo(enhancedKeywords);
  } catch (error: any) {
    console.error("[G1 Scraper] Error in Zona Sul search:", error.message);
    return [];
  }
}
