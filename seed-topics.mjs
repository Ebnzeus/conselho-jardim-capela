import { drizzle } from "drizzle-orm/mysql2";
import { newsTopics } from "./drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

const topics = [
  {
    name: "Jardim Capela",
    keywords: JSON.stringify([
      "Jardim Capela",
      "bairro Jardim Capela",
      "comunidade Jardim Capela",
      "moradores Jardim Capela"
    ]),
    description: "Notícias gerais sobre o bairro Jardim Capela",
    active: true,
  },
  {
    name: "Estrada do M'Boi Mirim",
    keywords: JSON.stringify([
      "Estrada do M'Boi Mirim",
      "M'Boi Mirim",
      "Estrada M Boi Mirim",
      "obras M'Boi Mirim"
    ]),
    description: "Notícias sobre a Estrada do M'Boi Mirim e região",
    active: true,
  },
  {
    name: "Leis e Projetos",
    keywords: JSON.stringify([
      "lei Jardim Capela",
      "projeto lei Capela",
      "decreto Jardim Capela",
      "legislação M'Boi Mirim"
    ]),
    description: "Leis, decretos e projetos relacionados ao bairro",
    active: true,
  },
  {
    name: "Obras e Construção",
    keywords: JSON.stringify([
      "obras Jardim Capela",
      "construção Capela",
      "infraestrutura M'Boi Mirim",
      "melhorias bairro Capela"
    ]),
    description: "Obras, construções e melhorias de infraestrutura",
    active: true,
  },
  {
    name: "Região do Fundão",
    keywords: JSON.stringify([
      "Fundão São Paulo",
      "região Fundão",
      "bairros Fundão",
      "zona sul Fundão"
    ]),
    description: "Notícias sobre a região do Fundão",
    active: true,
  },
  {
    name: "Conselho Gestor",
    keywords: JSON.stringify([
      "Conselho Gestor Jardim Capela",
      "conselho gestor Capela",
      "participação popular Capela",
      "reunião conselho Capela"
    ]),
    description: "Notícias sobre as ações do Conselho Gestor",
    active: true,
  },
];

async function seed() {
  console.log("🌱 Populando temas de monitoramento...");
  
  for (const topic of topics) {
    try {
      await db.insert(newsTopics).values(topic);
      console.log(`✅ Tema criado: ${topic.name}`);
    } catch (error) {
      console.error(`❌ Erro ao criar tema ${topic.name}:`, error.message);
    }
  }
  
  console.log("✨ Seed concluído!");
  process.exit(0);
}

seed();
