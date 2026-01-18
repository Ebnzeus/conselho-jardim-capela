import { SearchResult } from "./newsAggregator";

/**
 * Integração com YouTube RSS (sem necessidade de API key)
 * Busca vídeos sobre temas específicos
 */

interface YouTubeVideo {
  title: string;
  videoId: string;
  published: string;
  description: string;
  channelTitle: string;
  thumbnail: string;
}

/**
 * Busca vídeos no YouTube usando busca do Google
 * Como o YouTube RSS requer channel ID, vamos buscar vídeos via Google
 */
export async function searchYouTubeVideos(keywords: string[]): Promise<SearchResult[]> {
  console.log(`[YouTube] Searching for: ${keywords.join(", ")}`);
  
  const results: SearchResult[] = [];
  
  try {
    // Buscar vídeos do YouTube via Google News RSS
    // Adicionar "site:youtube.com" à query
    const query = encodeURIComponent(`${keywords.join(" ")} site:youtube.com`);
    const rssUrl = `https://news.google.com/rss/search?q=${query}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
    
    console.log(`[YouTube] Fetching RSS: ${rssUrl}`);
    
    const response = await fetch(rssUrl);
    
    if (!response.ok) {
      console.error(`[YouTube] HTTP error: ${response.status}`);
      return [];
    }
    
    const xmlText = await response.text();
    
    // Parse XML
    const videos = parseYouTubeRSS(xmlText);
    
    console.log(`[YouTube] Found ${videos.length} videos`);
    
    for (const video of videos) {
      results.push({
        title: video.title,
        snippet: video.description || "",
        url: video.videoId ? `https://www.youtube.com/watch?v=${video.videoId}` : "",
        source: video.channelTitle || "YouTube",
        publishedDate: video.published,
      });
    }
    
    return results;
  } catch (error) {
    console.error("[YouTube] Error:", error);
    return [];
  }
}

/**
 * Parse RSS para extrair vídeos do YouTube
 */
function parseYouTubeRSS(xml: string): YouTubeVideo[] {
  const videos: YouTubeVideo[] = [];
  
  try {
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const matches = Array.from(xml.matchAll(itemRegex));
    
    for (const match of matches) {
      const itemXml = match[1];
      
      const title = extractTag(itemXml, "title");
      const link = extractTag(itemXml, "link");
      const pubDate = extractTag(itemXml, "pubDate");
      const description = extractTag(itemXml, "description");
      
      // Verificar se é link do YouTube
      if (link.includes("youtube.com") || link.includes("youtu.be")) {
        // Extrair video ID
        const videoId = extractYouTubeId(link);
        
        // Extrair nome do canal do título (formato: "Título - Nome do Canal")
        let channelTitle = "YouTube";
        if (title.includes(" - ")) {
          const parts = title.split(" - ");
          channelTitle = parts[parts.length - 1];
        }
        
        if (videoId) {
          videos.push({
            title: cleanHtml(title),
            videoId,
            published: pubDate || new Date().toISOString(),
            description: cleanHtml(description),
            channelTitle: cleanHtml(channelTitle),
            thumbnail: `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
          });
        }
      }
    }
  } catch (error) {
    console.error("[YouTube] Parse error:", error);
  }
  
  return videos;
}

/**
 * Extrai ID do vídeo do YouTube de uma URL
 */
function extractYouTubeId(url: string): string {
  try {
    const urlObj = new URL(url);
    
    // youtube.com/watch?v=VIDEO_ID
    if (urlObj.hostname.includes("youtube.com")) {
      return urlObj.searchParams.get("v") || "";
    }
    
    // youtu.be/VIDEO_ID
    if (urlObj.hostname.includes("youtu.be")) {
      return urlObj.pathname.substring(1);
    }
  } catch {
    // Se falhar, tentar regex
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  }
  
  return "";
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
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}
