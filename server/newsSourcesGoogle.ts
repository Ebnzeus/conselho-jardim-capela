import { SearchResult } from "./newsAggregator";

/**
 * Integração com Google News RSS
 * Busca notícias reais sobre temas específicos
 */

interface GoogleNewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  source: string;
}

/**
 * Busca notícias no Google News RSS
 * @param keywords Array de palavras-chave
 * @returns Array de resultados
 */
export async function searchGoogleNews(keywords: string[]): Promise<SearchResult[]> {
  console.log(`[Google News] Searching for: ${keywords.join(", ")}`);
  
  const results: SearchResult[] = [];
  
  try {
    // Google News RSS Feed URL
    // Formato: https://news.google.com/rss/search?q=QUERY&hl=pt-BR&gl=BR&ceid=BR:pt-419
    const query = encodeURIComponent(keywords.join(" "));
    const rssUrl = `https://news.google.com/rss/search?q=${query}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
    
    console.log(`[Google News] Fetching RSS: ${rssUrl}`);
    
    const response = await fetch(rssUrl);
    
    if (!response.ok) {
      console.error(`[Google News] HTTP error: ${response.status}`);
      return [];
    }
    
    const xmlText = await response.text();
    
    // Parse XML manualmente (simples para RSS)
    const items = parseGoogleNewsRSS(xmlText);
    
    console.log(`[Google News] Found ${items.length} news articles`);
    
    for (const item of items) {
      results.push({
        title: item.title,
        snippet: item.description || "",
        url: item.link,
        source: item.source || "Google News",
        publishedDate: item.pubDate,
      });
    }
    
    return results;
  } catch (error) {
    console.error("[Google News] Error:", error);
    return [];
  }
}

/**
 * Parse simples de RSS XML do Google News
 */
function parseGoogleNewsRSS(xml: string): GoogleNewsItem[] {
  const items: GoogleNewsItem[] = [];
  
  try {
    // Regex para extrair items do RSS
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const matches = Array.from(xml.matchAll(itemRegex));
    
    for (const match of matches) {
      const itemXml = match[1];
      
      const title = extractTag(itemXml, "title");
      const link = extractTag(itemXml, "link");
      const pubDate = extractTag(itemXml, "pubDate");
      const description = extractTag(itemXml, "description");
      
      // Extrair fonte do título (Google News inclui fonte no título)
      // Formato: "Título da notícia - Nome da Fonte"
      let source = "Google News";
      if (title.includes(" - ")) {
        const parts = title.split(" - ");
        source = parts[parts.length - 1];
      }
      
      if (title && link) {
        items.push({
          title: cleanHtml(title),
          link: cleanHtml(link),
          pubDate: pubDate || new Date().toISOString(),
          description: cleanHtml(description),
          source: cleanHtml(source),
        });
      }
    }
  } catch (error) {
    console.error("[Google News] Parse error:", error);
  }
  
  return items;
}

/**
 * Extrai conteúdo de uma tag XML
 */
function extractTag(xml: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\/${tagName}>`, "i");
  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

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
