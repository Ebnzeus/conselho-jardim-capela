/**
 * Módulo de scraping do Diário Oficial
 * Pode ser chamado via tRPC ou cron job
 */

import { getDb } from "./db";
import { legislation } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { notifyOwner } from "./_core/notification";

const SYSTEM_USER_ID = 1;

interface ScrapingResult {
  success: boolean;
  newPublications: number;
  existingPublications: number;
  error?: string;
}

export async function scrapeDiarioOficial(): Promise<ScrapingResult> {
  try {
    console.log("[Scraper] Iniciando busca no Diário Oficial...");
    
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        newPublications: 0,
        existingPublications: 0,
        error: "Banco de dados não disponível",
      };
    }

    // URL de busca no Diário Oficial
    const searchUrl = "https://diariooficial.prefeitura.sp.gov.br/md_epubli_controlador.php?acao=materias_pesquisar";
    
    // Fazer requisição POST
    const response = await fetch(searchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        palavra_chave: "Jardim Capela",
        tipo_resultado: "qualquer",
        versao_diario: "indeterminada",
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    
    // Parse simples do HTML
    // Em produção, usar biblioteca como cheerio
    const publications: Array<{
      title: string;
      description: string;
      date: Date;
      url: string;
    }> = [];
    
    // Regex básico para extrair títulos
    const titleRegex = /<h3[^>]*>(.*?)<\/h3>/gi;
    const matches = Array.from(html.matchAll(titleRegex));
    
    for (const match of matches) {
      const title = match[1].replace(/<[^>]*>/g, "").trim();
      if (title.toLowerCase().includes("jardim capela")) {
        publications.push({
          title: title,
          description: "Publicação encontrada no Diário Oficial de São Paulo",
          date: new Date(),
          url: searchUrl,
        });
      }
    }

    console.log(`[Scraper] Encontradas ${publications.length} publicações`);

    // Salvar novas publicações
    let newCount = 0;
    let existingCount = 0;

    for (const pub of publications) {
      // Verificar se já existe
      const existing = await db
        .select()
        .from(legislation)
        .where(eq(legislation.title, pub.title))
        .limit(1);

      if (existing.length > 0) {
        existingCount++;
        continue;
      }

      // Inserir nova publicação
      await db.insert(legislation).values({
        title: pub.title,
        description: pub.description,
        category: "diario_oficial",
        externalLink: pub.url,
        publishDate: pub.date,
        addedBy: SYSTEM_USER_ID,
        published: true,
      });

      newCount++;
    }

    console.log(`[Scraper] Novas: ${newCount}, Existentes: ${existingCount}`);

    // Notificar gestores se houver novas publicações
    if (newCount > 0) {
      await notifyOwner({
        title: "Novas Publicações no Diário Oficial",
        content: `Foram encontradas ${newCount} nova(s) publicação(ões) relacionadas ao Jardim Capela no Diário Oficial de São Paulo. Acesse o painel administrativo para visualizar.`,
      });
    }

    return {
      success: true,
      newPublications: newCount,
      existingPublications: existingCount,
    };
    
  } catch (error) {
    console.error("[Scraper] Erro:", error);
    return {
      success: false,
      newPublications: 0,
      existingPublications: 0,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}
