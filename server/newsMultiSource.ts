import { SearchResult } from "./newsAggregator";
import { searchGoogleNews } from "./newsSourcesGoogle";
import { searchYouTubeVideos } from "./newsSourcesYouTube";
import { searchReddit } from "./newsSourcesReddit";
import { searchNewsAPI } from "./newsSourcesNewsAPI";
import { scrapeG1SaoPaulo } from "./newsScraperG1";
import { scrapePrefeituraSP } from "./newsScraperPrefeitura";
import { deduplicateAndEnrichNews, filterByRelevance } from "./newsDeduplication";

/**
 * Sistema de busca paralela em múltiplas APIs com fallback e cache
 */

interface MultiSourceResult {
  results: SearchResult[];
  sources: {
    google: { success: boolean; count: number; error?: string };
    youtube: { success: boolean; count: number; error?: string };
    reddit: { success: boolean; count: number; error?: string };
    newsapi: { success: boolean; count: number; error?: string };
    g1: { success: boolean; count: number; error?: string };
    prefeitura: { success: boolean; count: number; error?: string };
  };
  totalFound: number;
  totalAfterDedup: number;
}

// Cache simples em memória (em produção, usar Redis)
const cache = new Map<string, { results: SearchResult[]; timestamp: number }>();
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6 horas

/**
 * Busca em múltiplas APIs simultaneamente com fallback
 * @param keywords Array de palavras-chave
 * @param useCache Se deve usar cache
 * @returns Resultados agregados de todas as fontes
 */
export async function searchMultipleSources(
  keywords: string[],
  useCache: boolean = true
): Promise<MultiSourceResult> {
  console.log(`[MultiSource] Searching for: ${keywords.join(", ")}`);
  
  const cacheKey = keywords.join("|").toLowerCase();
  
  // Verificar cache
  if (useCache && cache.has(cacheKey)) {
    const cached = cache.get(cacheKey)!;
    const age = Date.now() - cached.timestamp;
    
    if (age < CACHE_TTL) {
      console.log(`[MultiSource] Cache hit (age: ${Math.round(age / 1000 / 60)}min)`);
      return {
        results: cached.results,
        sources: {
          google: { success: true, count: 0 },
          youtube: { success: true, count: 0 },
          reddit: { success: true, count: 0 },
          newsapi: { success: true, count: 0 },
          g1: { success: true, count: 0 },
          prefeitura: { success: true, count: 0 },
        },
        totalFound: cached.results.length,
        totalAfterDedup: cached.results.length,
      };
    }
    
    // Cache expirado
    cache.delete(cacheKey);
  }
  
  const result: MultiSourceResult = {
    results: [],
    sources: {
      google: { success: false, count: 0 },
      youtube: { success: false, count: 0 },
      reddit: { success: false, count: 0 },
      newsapi: { success: false, count: 0 },
      g1: { success: false, count: 0 },
      prefeitura: { success: false, count: 0 },
    },
    totalFound: 0,
    totalAfterDedup: 0,
  };
  
  // Obter API key do NewsAPI (se configurada)
  const newsApiKey = process.env.NEWSAPI_KEY;
  
  // Buscar em paralelo com Promise.allSettled (não falha se uma API falhar)
  const [googleResult, youtubeResult, redditResult, newsapiResult, g1Result, prefeituraResult] = await Promise.allSettled([
    searchGoogleNews(keywords),
    searchYouTubeVideos(keywords),
    searchReddit(keywords),
    searchNewsAPI(keywords, newsApiKey),
    scrapeG1SaoPaulo(keywords),
    scrapePrefeituraSP(keywords),
  ]);
  
  // Processar resultado do Google News
  if (googleResult.status === "fulfilled") {
    result.sources.google.success = true;
    result.sources.google.count = googleResult.value.length;
    result.results.push(...googleResult.value);
    console.log(`[MultiSource] Google News: ${googleResult.value.length} results`);
  } else {
    result.sources.google.error = googleResult.reason?.message || "Unknown error";
    console.error(`[MultiSource] Google News failed:`, googleResult.reason);
  }
  
  // Processar resultado do YouTube
  if (youtubeResult.status === "fulfilled") {
    result.sources.youtube.success = true;
    result.sources.youtube.count = youtubeResult.value.length;
    result.results.push(...youtubeResult.value);
    console.log(`[MultiSource] YouTube: ${youtubeResult.value.length} results`);
  } else {
    result.sources.youtube.error = youtubeResult.reason?.message || "Unknown error";
    console.error(`[MultiSource] YouTube failed:`, youtubeResult.reason);
  }
  
  // Processar resultado do Reddit
  if (redditResult.status === "fulfilled") {
    result.sources.reddit.success = true;
    result.sources.reddit.count = redditResult.value.length;
    result.results.push(...redditResult.value);
    console.log(`[MultiSource] Reddit: ${redditResult.value.length} results`);
  } else {
    result.sources.reddit.error = redditResult.reason?.message || "Unknown error";
    console.error(`[MultiSource] Reddit failed:`, redditResult.reason);
  }
  
  // Processar resultado do NewsAPI
  if (newsapiResult.status === "fulfilled") {
    result.sources.newsapi.success = true;
    result.sources.newsapi.count = newsapiResult.value.length;
    result.results.push(...newsapiResult.value);
    console.log(`[MultiSource] NewsAPI: ${newsapiResult.value.length} results`);
  } else {
    result.sources.newsapi.error = newsapiResult.reason?.message || "Unknown error";
    console.error(`[MultiSource] NewsAPI failed:`, newsapiResult.reason);
  }
  
  // Processar resultado do G1
  if (g1Result.status === "fulfilled") {
    result.sources.g1.success = true;
    result.sources.g1.count = g1Result.value.length;
    result.results.push(...g1Result.value);
    console.log(`[MultiSource] G1: ${g1Result.value.length} results`);
  } else {
    result.sources.g1.error = g1Result.reason?.message || "Unknown error";
    console.error(`[MultiSource] G1 failed:`, g1Result.reason);
  }
  
  // Processar resultado da Prefeitura
  if (prefeituraResult.status === "fulfilled") {
    result.sources.prefeitura.success = true;
    result.sources.prefeitura.count = prefeituraResult.value.length;
    result.results.push(...prefeituraResult.value);
    console.log(`[MultiSource] Prefeitura: ${prefeituraResult.value.length} results`);
  } else {
    result.sources.prefeitura.error = prefeituraResult.reason?.message || "Unknown error";
    console.error(`[MultiSource] Prefeitura failed:`, prefeituraResult.reason);
  }
  
  result.totalFound = result.results.length;
  
  console.log(`[MultiSource] Total found: ${result.totalFound} results from ${
    [result.sources.google.success, result.sources.youtube.success, result.sources.reddit.success, result.sources.newsapi.success, result.sources.g1.success, result.sources.prefeitura.success]
      .filter(Boolean).length
  }/6 sources`);
  
  // Deduplic e enriquecer com IA
  if (result.results.length > 0) {
    console.log(`[MultiSource] Deduplicating and enriching...`);
    const deduplicated = await deduplicateAndEnrichNews(result.results);
    const filtered = filterByRelevance(deduplicated, 50); // Score mínimo 50
    
    result.results = filtered;
    result.totalAfterDedup = filtered.length;
    
    console.log(`[MultiSource] After dedup and filter: ${filtered.length} results`);
    
    // Salvar no cache
    cache.set(cacheKey, {
      results: filtered,
      timestamp: Date.now(),
    });
  }
  
  return result;
}

/**
 * Limpa cache expirado (chamar periodicamente)
 */
export function cleanExpiredCache(): void {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [key, value] of Array.from(cache.entries())) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`[MultiSource] Cleaned ${cleaned} expired cache entries`);
  }
}

/**
 * Limpa todo o cache
 */
export function clearCache(): void {
  const size = cache.size;
  cache.clear();
  console.log(`[MultiSource] Cleared ${size} cache entries`);
}
