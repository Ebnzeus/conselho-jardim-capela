import { getDb } from "./db";
import { aggregatedNews } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Remove HTML tags from aggregated news summaries
 */
async function cleanHtml(text: string): Promise<string> {
  if (!text) return "";
  
  // Remove HTML tags
  let cleaned = text.replace(/<[^>]*>/g, "");
  
  // Decode HTML entities
  cleaned = cleaned
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  
  // Remove extra whitespace
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  
  return cleaned;
}

export async function cleanAllAggregatedNews() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  try {
    // Get all approved aggregated news
    const news = await db
      .select()
      .from(aggregatedNews)
      .where(eq(aggregatedNews.approved, true));

    console.log(`Found ${news.length} approved aggregated news to clean`);

    for (const item of news) {
      const cleanedSummary = await cleanHtml(item.summary || "");
      
      if (cleanedSummary !== item.summary) {
        await db
          .update(aggregatedNews)
          .set({ summary: cleanedSummary })
          .where(eq(aggregatedNews.id, item.id));
        
        console.log(`Cleaned news ID ${item.id}: "${item.title}"`);
      }
    }

    console.log("Cleanup completed successfully");
  } catch (error) {
    console.error("Error cleaning aggregated news:", error);
    throw error;
  }
}

// Run if called directly
cleanAllAggregatedNews()
  .then(() => {
    console.log("Done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed:", error);
    process.exit(1);
  });
