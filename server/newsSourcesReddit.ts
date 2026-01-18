import { SearchResult } from "./newsAggregator";

/**
 * Integração com Reddit JSON API
 * Busca discussões e posts sobre temas específicos
 */

interface RedditPost {
  title: string;
  url: string;
  created_utc: number;
  selftext: string;
  author: string;
  subreddit: string;
  score: number;
  num_comments: number;
  permalink: string;
}

/**
 * Busca posts no Reddit sobre palavras-chave
 * @param keywords Array de palavras-chave
 * @returns Array de resultados
 */
export async function searchReddit(keywords: string[]): Promise<SearchResult[]> {
  console.log(`[Reddit] Searching for: ${keywords.join(", ")}`);
  
  const results: SearchResult[] = [];
  
  try {
    // Reddit JSON API (sem autenticação)
    // Formato: https://www.reddit.com/search.json?q=QUERY&limit=25
    const query = encodeURIComponent(keywords.join(" "));
    const apiUrl = `https://www.reddit.com/search.json?q=${query}&limit=25&sort=relevance`;
    
    console.log(`[Reddit] Fetching: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)',
      },
    });
    
    if (!response.ok) {
      console.error(`[Reddit] HTTP error: ${response.status}`);
      return [];
    }
    
    const data = await response.json();
    
    if (!data.data || !data.data.children) {
      console.log(`[Reddit] No results found`);
      return [];
    }
    
    const posts = data.data.children
      .map((child: any) => child.data as RedditPost)
      .filter((post: RedditPost) => post && post.title);
    
    console.log(`[Reddit] Found ${posts.length} posts`);
    
    for (const post of posts) {
      results.push({
        title: post.title,
        snippet: post.selftext || `${post.num_comments} comentários • ${post.score} pontos`,
        url: `https://www.reddit.com${post.permalink}`,
        source: `r/${post.subreddit}`,
        publishedDate: new Date(post.created_utc * 1000).toISOString(),
      });
    }
    
    return results;
  } catch (error) {
    console.error("[Reddit] Error:", error);
    return [];
  }
}
