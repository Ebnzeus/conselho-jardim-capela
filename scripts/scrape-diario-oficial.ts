import { drizzle } from "drizzle-orm/mysql2";
import { legislation } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL!);

// ID do sistema para publicações automáticas
const SYSTEM_USER_ID = 1;

/**
 * Script de scraping do Diário Oficial de São Paulo
 * Busca por publicações relacionadas ao "Jardim Capela"
 */

interface DiarioPublication {
  title: string;
  description: string;
  date: Date;
  url: string;
  referenceNumber?: string;
}

async function scrapeDiarioOficial(): Promise<DiarioPublication[]> {
  console.log("🔍 Buscando publicações no Diário Oficial...");
  
  // URL de busca no Diário Oficial
  const searchUrl = "https://diariooficial.prefeitura.sp.gov.br/md_epubli_controlador.php?acao=materias_pesquisar";
  
  try {
    // Fazer requisição POST com o termo de busca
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
    
    // Parse básico do HTML (em produção, usar biblioteca como cheerio)
    const publications: DiarioPublication[] = [];
    
    // Regex para extrair publicações (simplificado)
    // Em produção, usar um parser HTML adequado
    const titleRegex = /<h3[^>]*>(.*?)<\/h3>/gi;
    const matches = html.matchAll(titleRegex);
    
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

    console.log(`✅ Encontradas ${publications.length} publicações`);
    return publications;
    
  } catch (error) {
    console.error("❌ Erro ao buscar no Diário Oficial:", error);
    return [];
  }
}

async function savePublications(publications: DiarioPublication[]) {
  console.log("\n💾 Salvando publicações no banco de dados...");
  
  let newCount = 0;
  let existingCount = 0;

  for (const pub of publications) {
    try {
      // Verificar se já existe
      const existing = await db
        .select()
        .from(legislation)
        .where(eq(legislation.title, pub.title))
        .limit(1);

      if (existing.length > 0) {
        console.log(`⏭️  Já existe: ${pub.title}`);
        existingCount++;
        continue;
      }

      // Inserir nova publicação
      await db.insert(legislation).values({
        title: pub.title,
        description: pub.description,
        category: "diario_oficial",
        externalLink: pub.url,
        referenceNumber: pub.referenceNumber,
        publishDate: pub.date,
        addedBy: SYSTEM_USER_ID,
        published: true,
      });

      console.log(`✅ Nova publicação: ${pub.title}`);
      newCount++;
      
    } catch (error) {
      console.error(`❌ Erro ao salvar publicação "${pub.title}":`, error);
    }
  }

  console.log(`\n📊 Resumo:`);
  console.log(`   - Novas publicações: ${newCount}`);
  console.log(`   - Já existentes: ${existingCount}`);
  
  return { newCount, existingCount };
}

async function main() {
  console.log("🚀 Iniciando busca automática no Diário Oficial\n");
  console.log("📅 Data:", new Date().toLocaleString("pt-BR"));
  console.log("🔎 Termo de busca: Jardim Capela\n");

  const publications = await scrapeDiarioOficial();
  
  if (publications.length > 0) {
    const result = await savePublications(publications);
    
    if (result.newCount > 0) {
      console.log("\n🔔 Novas publicações encontradas! Os gestores devem ser notificados.");
    } else {
      console.log("\n✅ Nenhuma nova publicação encontrada.");
    }
  } else {
    console.log("\n📭 Nenhuma publicação encontrada para 'Jardim Capela'");
  }

  console.log("\n✨ Processo concluído!");
}

// Executar
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erro fatal:", error);
    process.exit(1);
  });
