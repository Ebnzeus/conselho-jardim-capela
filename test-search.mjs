import { searchRealNews } from "./server/realNewsSearch.ts";

console.log("🔍 Testando busca real de notícias...\n");

try {
  const results = await searchRealNews(["Jardim Capela", "São Paulo"], "past_month");
  
  console.log(`✅ Busca concluída: ${results.length} resultados encontrados\n`);
  
  if (results.length > 0) {
    console.log("📰 Primeiros 3 resultados:\n");
    results.slice(0, 3).forEach((result, index) => {
      console.log(`${index + 1}. ${result.title}`);
      console.log(`   Fonte: ${result.source}`);
      console.log(`   URL: ${result.url}`);
      console.log(`   Snippet: ${result.snippet.substring(0, 100)}...`);
      console.log("");
    });
  } else {
    console.log("❌ Nenhum resultado encontrado");
  }
} catch (error) {
  console.error("❌ Erro na busca:", error.message);
  console.error(error);
}
