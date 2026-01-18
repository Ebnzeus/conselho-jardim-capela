import { runNewsAggregator } from "./server/newsAggregator.ts";

console.log("🚀 Executando agregador de notícias...\n");

try {
  const result = await runNewsAggregator();
  console.log("\n✅ Agregador executado com sucesso!");
  console.log(`📊 Resultado:`, result);
} catch (error) {
  console.error("\n❌ Erro ao executar agregador:", error);
}
