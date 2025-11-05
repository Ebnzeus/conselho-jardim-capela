import { drizzle } from "drizzle-orm/mysql2";
import { legislation } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

// ID do sistema para leis pré-cadastradas
const SYSTEM_USER_ID = 1;

const legislationData = [
  // Conselhos Gestores
  {
    title: "Lei Municipal nº 13.399/2002",
    description: "Dispõe sobre a criação de Subprefeituras no Município de São Paulo e estabelece procedimentos para sua implementação.",
    category: "conselho_gestor",
    referenceNumber: "Lei 13.399/2002",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13399-de-1-de-agosto-de-2002",
    publishedAt: new Date("2002-08-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Decreto Municipal nº 43.407/2003",
    description: "Regulamenta o disposto na Lei nº 13.399/2002, que dispõe sobre a criação de Subprefeituras no Município de São Paulo.",
    category: "conselho_gestor",
    referenceNumber: "Decreto 43.407/2003",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/decreto-43407-de-1-de-agosto-de-2003",
    publishedAt: new Date("2003-08-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Municipal nº 13.881/2004 - Participação Popular",
    description: "Dispõe sobre a participação popular na elaboração, fiscalização e acompanhamento da execução do Plano Plurianual, da Lei de Diretrizes Orçamentárias e do Orçamento Anual.",
    category: "conselho_gestor",
    referenceNumber: "Lei 13.881/2004",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13881-de-30-de-julho-de-2004",
    publishedAt: new Date("2004-07-30"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Direitos dos Moradores
  {
    title: "Lei Orgânica do Município de São Paulo",
    description: "Lei Orgânica que estabelece os princípios fundamentais, direitos e garantias dos cidadãos paulistanos.",
    category: "direitos_moradores",
    referenceNumber: "Lei Orgânica Municipal",
    externalUrl: "https://www.prefeitura.sp.gov.br/cidade/secretarias/upload/educacao/cme/LOM.pdf",
    publishedAt: new Date("1990-04-04"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Municipal nº 16.050/2014 - Plano Diretor Estratégico",
    description: "Aprova a Política de Desenvolvimento Urbano e o Plano Diretor Estratégico do Município de São Paulo e revoga a Lei nº 13.430/2002.",
    category: "direitos_moradores",
    referenceNumber: "Lei 16.050/2014",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16050-de-31-de-julho-de-2014",
    publishedAt: new Date("2014-07-31"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Municipal nº 16.402/2016 - Lei de Parcelamento, Uso e Ocupação do Solo",
    description: "Disciplina o parcelamento, o uso e a ocupação do solo no Município de São Paulo, de acordo com a Lei nº 16.050/2014 - Plano Diretor Estratégico.",
    category: "direitos_moradores",
    referenceNumber: "Lei 16.402/2016",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16402-de-22-de-marco-de-2016",
    publishedAt: new Date("2016-03-22"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Municipal nº 15.442/2011 - Limpeza de Imóveis",
    description: "Dispõe sobre a limpeza de imóveis, o fechamento de terrenos não edificados e a construção e manutenção de passeios.",
    category: "direitos_moradores",
    referenceNumber: "Lei 15.442/2011",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-15442-de-9-de-setembro-de-2011",
    publishedAt: new Date("2011-09-09"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Obrigações da Prefeitura
  {
    title: "Lei Federal nº 12.527/2011 - Lei de Acesso à Informação",
    description: "Regula o acesso a informações previsto na Constituição Federal e estabelece procedimentos a serem observados pela União, Estados, Distrito Federal e Municípios.",
    category: "obrigacoes_prefeitura",
    referenceNumber: "Lei Federal 12.527/2011",
    externalUrl: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm",
    publishedAt: new Date("2011-11-18"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Complementar Federal nº 101/2000 - Lei de Responsabilidade Fiscal",
    description: "Estabelece normas de finanças públicas voltadas para a responsabilidade na gestão fiscal.",
    category: "obrigacoes_prefeitura",
    referenceNumber: "LC 101/2000",
    externalUrl: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp101.htm",
    publishedAt: new Date("2000-05-04"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Código de Obras e Edificações - Lei Municipal nº 16.642/2017",
    description: "Dispõe sobre as regras gerais e específicas a serem obedecidas no projeto, licenciamento, execução, manutenção e utilização de obras e edificações.",
    category: "obrigacoes_prefeitura",
    referenceNumber: "Lei 16.642/2017",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16642-de-9-de-maio-de-2017",
    publishedAt: new Date("2017-05-09"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Saúde e Saneamento
  {
    title: "Lei Municipal nº 13.725/2004 - Código Sanitário Municipal",
    description: "Institui o Código Sanitário do Município de São Paulo.",
    category: "direitos_moradores",
    referenceNumber: "Lei 13.725/2004",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13725-de-9-de-janeiro-de-2004",
    publishedAt: new Date("2004-01-09"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "Lei Municipal nº 16.974/2018 - Política Municipal de Saneamento Básico",
    description: "Dispõe sobre a Política Municipal de Saneamento Básico e o Plano Municipal de Saneamento Básico.",
    category: "direitos_moradores",
    referenceNumber: "Lei 16.974/2018",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16974-de-22-de-junho-de-2018",
    publishedAt: new Date("2018-06-22"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Meio Ambiente
  {
    title: "Lei Municipal nº 16.050/2014 - Áreas Verdes e Meio Ambiente",
    description: "Estabelece diretrizes para áreas verdes, parques e preservação ambiental no município.",
    category: "direitos_moradores",
    referenceNumber: "Lei 16.050/2014 - Cap. Meio Ambiente",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16050-de-31-de-julho-de-2014",
    publishedAt: new Date("2014-07-31"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Transporte e Mobilidade
  {
    title: "Lei Municipal nº 16.673/2017 - Política Municipal de Mobilidade Urbana",
    description: "Institui a Política Municipal de Mobilidade Urbana e o Sistema Municipal de Mobilidade Urbana.",
    category: "direitos_moradores",
    referenceNumber: "Lei 16.673/2017",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-16673-de-13-de-junho-de-2017",
    publishedAt: new Date("2017-06-13"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Segurança
  {
    title: "Lei Municipal nº 13.866/2004 - Guarda Civil Metropolitana",
    description: "Dispõe sobre a Guarda Civil Metropolitana e dá outras providências.",
    category: "direitos_moradores",
    referenceNumber: "Lei 13.866/2004",
    externalUrl: "https://legislacao.prefeitura.sp.gov.br/leis/lei-13866-de-19-de-julho-de-2004",
    publishedAt: new Date("2004-07-19"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },

  // Orçamento (Exemplos - devem ser atualizados anualmente)
  {
    title: "LDO 2025 - Lei de Diretrizes Orçamentárias",
    description: "Dispõe sobre as diretrizes para a elaboração da Lei Orçamentária de 2025 e dá outras providências.",
    category: "ldo",
    referenceNumber: "LDO 2025",
    externalUrl: "https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/orcamento/",
    publishedAt: new Date("2024-07-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
  {
    title: "LOA 2025 - Lei Orçamentária Anual",
    description: "Estima a receita e fixa a despesa do Município de São Paulo para o exercício de 2025.",
    category: "ldo",
    referenceNumber: "LOA 2025",
    externalUrl: "https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/orcamento/",
    publishedAt: new Date("2024-12-01"),
    addedBy: SYSTEM_USER_ID,
    published: true,
  },
];

async function seedLegislation() {
  console.log("🌱 Iniciando seed de legislação...");

  try {
    for (const item of legislationData) {
      await db.insert(legislation).values(item);
      console.log(`✅ Adicionado: ${item.title}`);
    }

    console.log("\n✨ Seed de legislação concluído com sucesso!");
    console.log(`📊 Total de leis cadastradas: ${legislationData.length}`);
  } catch (error) {
    console.error("❌ Erro ao fazer seed de legislação:", error);
    throw error;
  }
}

// Executar seed
seedLegislation()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
