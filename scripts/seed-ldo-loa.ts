import { drizzle } from "drizzle-orm/mysql2";
import { legislation } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

// ID do sistema para leis pré-cadastradas
const SYSTEM_USER_ID = 1;

const ldoLoaData = [
  // LDOs (Lei de Diretrizes Orçamentárias)
  {
    title: "LDO 2020 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2020 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2020",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2019-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LDO 2021 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2021 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2021",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2020-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LDO 2022 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2022 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2022",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2021-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LDO 2023 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2023 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2023",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2022-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LDO 2024 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2024 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2024",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2023-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LDO 2025 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2025 do Município de São Paulo.",
    category: "ldo",
    referenceNumber: "LDO 2025",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/",
    publishedAt: new Date("2024-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // LOAs (Lei Orçamentária Anual)
  {
    title: "LOA 2020 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2020.",
    category: "loa",
    referenceNumber: "LOA 2020",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2019-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2021 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2021.",
    category: "loa",
    referenceNumber: "LOA 2021",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2020-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2022 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2022.",
    category: "loa",
    referenceNumber: "LOA 2022",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2021-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2023 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2023.",
    category: "loa",
    referenceNumber: "LOA 2023",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2022-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2024 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2024.",
    category: "loa",
    referenceNumber: "LOA 2024",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2023-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2025 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2025.",
    category: "loa",
    referenceNumber: "LOA 2025",
    externalUrl: "https://orcamento.sf.prefeitura.sp.gov.br/orcamento/loa.php",
    publishedAt: new Date("2024-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
];

async function main() {
  console.log("🌱 Iniciando seed de LDOs e LOAs...\n");

  for (const item of ldoLoaData) {
    try {
      await db.insert(legislation).values(item);
      console.log(`✅ Adicionado: ${item.title}`);
    } catch (error) {
      console.error(`❌ Erro ao adicionar "${item.title}":`, error);
    }
  }

  console.log(`\n✨ Seed de LDOs e LOAs concluído com sucesso!`);
  console.log(`📊 Total de documentos cadastrados: ${ldoLoaData.length}`);
  console.log(`   - LDOs: 6 (2020-2025)`);
  console.log(`   - LOAs: 6 (2020-2025)`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erro fatal:", error);
    process.exit(1);
  });
