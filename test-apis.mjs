import { searchGoogleNews } from "./server/newsSourcesGoogle.ts";
import { searchYouTubeVideos } from "./server/newsSourcesYouTube.ts";

async function testAPIs() {
  console.log("=== Testing News APIs ===\n");
  
  const keywords = ["Jardim Capela", "São Paulo"];
  
  console.log(`Keywords: ${keywords.join(", ")}\n`);
  
  // Test Google News
  console.log("1. Testing Google News RSS...");
  try {
    const googleResults = await searchGoogleNews(keywords);
    console.log(`✅ Google News: ${googleResults.length} results`);
    if (googleResults.length > 0) {
      console.log("First result:", googleResults[0]);
    }
  } catch (error) {
    console.error("❌ Google News error:", error.message);
  }
  
  console.log("\n2. Testing YouTube...");
  try {
    const youtubeResults = await searchYouTubeVideos(keywords);
    console.log(`✅ YouTube: ${youtubeResults.length} results`);
    if (youtubeResults.length > 0) {
      console.log("First result:", youtubeResults[0]);
    }
  } catch (error) {
    console.error("❌ YouTube error:", error.message);
  }
  
  console.log("\n=== Test Complete ===");
}

testAPIs();
