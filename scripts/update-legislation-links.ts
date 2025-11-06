import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import { legislation } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

const legislationLinks = [
  {
    referenceNumber: "Lei 13.885/2004",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13885-de-25-de-agosto-de-2004"
  },
  {
    referenceNumber: "Lei 16.050/2014",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16050-de-31-de-julho-de-2014"
  },
  {
    referenceNumber: "Lei 16.402/2016",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16402-de-22-de-marco-de-2016"
  },
  {
    referenceNumber: "Lei 16.050/2014",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16050-de-31-de-julho-de-2014"
  },
  {
    referenceNumber: "Código Sanitário Municipal",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13725-de-9-de-janeiro-de-2004"
  },
  {
    referenceNumber: "Lei 16.673/2017",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16673-de-13-de-junho-de-2017"
  },
  {
    referenceNumber: "Lei 16.642/2017",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16642-de-9-de-maio-de-2017"
  },
  {
    referenceNumber: "Lei 15.764/2013",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-15764-de-27-de-maio-de-2013"
  },
  {
    referenceNumber: "Lei 16.496/2016",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16496-de-20-de-julho-de-2016"
  },
  {
    referenceNumber: "Lei 15.442/2011",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-15442-de-9-de-setembro-de-2011"
  },
  {
    referenceNumber: "Lei 13.478/2002",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13478-de-30-de-dezembro-de-2002"
  },
  {
    referenceNumber: "Lei 13.430/2002",
    url: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13430-de-13-de-setembro-de-2002"
  }
];

async function updateLinks() {
  console.log("Atualizando links das leis municipais...");
  
  for (const item of legislationLinks) {
    try {
      const result = await db
        .update(legislation)
        .set({ url: item.url })
        .where(eq(legislation.referenceNumber, item.referenceNumber));
      
      console.log(`✓ Atualizado: ${item.referenceNumber}`);
    } catch (error) {
      console.error(`✗ Erro ao atualizar ${item.referenceNumber}:`, error);
    }
  }
  
  console.log("\nAtualização concluída!");
  process.exit(0);
}

updateLinks();
