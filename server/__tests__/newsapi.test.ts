import { describe, it, expect } from "vitest";
import { testNewsAPIKey } from "../newsSourcesNewsAPI";

describe("NewsAPI Integration", () => {
  it("should validate NewsAPI key", async () => {
    const apiKey = process.env.NEWSAPI_KEY;
    
    // Se não houver API key, pular teste
    if (!apiKey) {
      console.log("NEWSAPI_KEY not set, skipping test");
      return;
    }

    // Testar se a API key é válida
    const isValid = await testNewsAPIKey(apiKey);
    
    expect(isValid).toBe(true);
  }, 10000); // Timeout de 10 segundos
});
