import { ENV } from "./_core/env";
import { searchGoogleNews } from "./newsSourcesGoogle";
import { searchYouTubeVideos } from "./newsSourcesYouTube";

/**
 * Módulo de busca real de notícias usando a API do Manus
 * Integra com o sistema de busca para encontrar notícias reais
 */

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
  source: string;
  publishedDate?: string;
}

/**
 * Busca notícias reais usando a API do Manus
 * @param keywords Array de palavras-chave para buscar
 * @param timeRange Período de busca (past_day, past_week, past_month, past_year)
 * @returns Array de resultados de busca
 */
export async function searchRealNews(
  keywords: string[],
  timeRange: "past_day" | "past_week" | "past_month" | "past_year" = "past_month"
): Promise<SearchResult[]> {
  console.log(`[Real News Search] Searching for: ${keywords.join(", ")}`);

  try {
    const allResults: SearchResult[] = [];

    // 1. Buscar notícias no Google News RSS
    console.log("[Real News Search] Fetching from Google News...");
    const googleNews = await searchGoogleNews(keywords);
    allResults.push(...googleNews);

    // 2. Buscar vídeos no YouTube
    console.log("[Real News Search] Fetching from YouTube...");
    const youtubeVideos = await searchYouTubeVideos(keywords);
    allResults.push(...youtubeVideos);

    console.log(`[Real News Search] Total found: ${allResults.length} results (${googleNews.length} news + ${youtubeVideos.length} videos)`);
    return allResults;
  } catch (error) {
    console.error("[Real News Search] Error:", error);
    return [];
  }
}

/**
 * Extrai o domínio de uma URL
 */
function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace("www.", "");
  } catch {
    return "Fonte desconhecida";
  }
}
