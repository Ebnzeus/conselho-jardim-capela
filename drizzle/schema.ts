import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Links úteis para serviços da Prefeitura e outros recursos importantes
 */
export const usefulLinks = mysqlTable("usefulLinks", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  url: varchar("url", { length: 500 }).notNull(),
  category: mysqlEnum("category", [
    "coleta_lixo",
    "saude",
    "educacao",
    "transporte",
    "documentos",
    "outros"
  ]).notNull(),
  icon: varchar("icon", { length: 50 }), // Nome do ícone lucide-react
  featured: int("featured", { unsigned: true }).default(0).notNull(), // 1 = destaque, 0 = normal
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UsefulLink = typeof usefulLinks.$inferSelect;
export type InsertUsefulLink = typeof usefulLinks.$inferInsert;

/**
 * Tabela de cadastro de moradores
 */
export const residents = mysqlTable("residents", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  cpf: varchar("cpf", { length: 14 }),
  consentLgpd: boolean("consentLgpd").default(false).notNull(),
  consentDate: timestamp("consentDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Resident = typeof residents.$inferSelect;
export type InsertResident = typeof residents.$inferInsert;

/**
 * Tabela de notícias/ações do Conselho
 */
export const news = mysqlTable("news", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  coverImage: text("coverImage"),
  externalLink: text("externalLink"),
  additionalImagesJson: text("additionalImagesJson"),
  authorId: int("authorId").notNull(),
  published: boolean("published").default(false).notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type News = typeof news.$inferSelect;
export type InsertNews = typeof news.$inferInsert;

/**
 * Tabela de álbuns de fotos
 */
export const albums = mysqlTable("albums", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  coverImageUrl: text("coverImageUrl"),
  createdBy: int("createdBy").notNull(),
  published: boolean("published").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Album = typeof albums.$inferSelect;
export type InsertAlbum = typeof albums.$inferInsert;

/**
 * Tabela de galeria de mídia (fotos e vídeos)
 */
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  albumId: int("albumId"),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  type: mysqlEnum("type", ["image", "video"]).notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnailUrl"),
  isShort: boolean("isShort").default(false).notNull(),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

/**
 * Tabela de configurações do site
 */
export const siteSettings = mysqlTable("siteSettings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;

/**
 * Tabela de legislação e documentos legais
 */
export const legislation = mysqlTable("legislation", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", [
    "lei_municipal",
    "diario_oficial",
    "ldo",
    "loa",
    "conselho_gestor",
    "direitos_moradores",
    "obrigacoes_prefeitura",
    "outras"
  ]).notNull(),
  documentUrl: text("documentUrl"),
  externalLink: text("externalLink"),
  referenceNumber: varchar("referenceNumber", { length: 100 }),
  publishDate: timestamp("publishDate"),
  addedBy: int("addedBy").notNull(),
  published: boolean("published").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Legislation = typeof legislation.$inferSelect;
export type InsertLegislation = typeof legislation.$inferInsert;

/**
 * Tabela de eventos do Conselho
 */
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  eventDate: timestamp("eventDate").notNull(),
  endDate: timestamp("endDate"),
  createdBy: int("createdBy").notNull(),
  published: boolean("published").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

/**
 * Tabela de avisos importantes
 */
export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["info", "warning", "urgent"]).default("info").notNull(),
  createdBy: int("createdBy").notNull(),
  published: boolean("published").default(true).notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;

/**
 * Relacionamento entre notícias e imagens (múltiplas imagens por notícia)
 */
export const newsImages = mysqlTable("newsImages", {
  id: int("id").autoincrement().primaryKey(),
  newsId: int("newsId").notNull(),
  mediaId: int("mediaId").notNull(),
  order: int("order").default(0).notNull(), // Ordem de exibição das imagens
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsImage = typeof newsImages.$inferSelect;
export type InsertNewsImage = typeof newsImages.$inferInsert;

/**
 * Tabela de temas/categorias para monitoramento automático de notícias
 */
export const newsTopics = mysqlTable("newsTopics", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  keywords: text("keywords").notNull(), // JSON array de palavras-chave
  description: text("description"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsTopic = typeof newsTopics.$inferSelect;
export type InsertNewsTopic = typeof newsTopics.$inferInsert;

/**
 * Tabela de notícias agregadas automaticamente de fontes externas
 */
export const aggregatedNews = mysqlTable("aggregatedNews", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  summary: text("summary"),
  content: text("content"),
  sourceUrl: text("sourceUrl").notNull(),
  sourceName: varchar("sourceName", { length: 255 }).notNull(),
  author: varchar("author", { length: 255 }),
  imageUrl: text("imageUrl"),
  topicId: int("topicId"),
  relevanceScore: int("relevanceScore").default(0), // 0-100
  publishedAt: timestamp("publishedAt"),
  approved: boolean("approved").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),
  contentHash: varchar("contentHash", { length: 64 }).notNull().unique(), // Para detectar duplicatas
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AggregatedNews = typeof aggregatedNews.$inferSelect;
export type InsertAggregatedNews = typeof aggregatedNews.$inferInsert;

/**
 * Tabela de log de execuções do agregador de notícias
 */
export const newsAggregatorLog = mysqlTable("newsAggregatorLog", {
  id: int("id").autoincrement().primaryKey(),
  topicId: int("topicId"),
  status: mysqlEnum("status", ["success", "error", "partial"]).notNull(),
  newsFound: int("newsFound").default(0).notNull(),
  newsAdded: int("newsAdded").default(0).notNull(),
  errorMessage: text("errorMessage"),
  executionTime: int("executionTime"), // em segundos
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NewsAggregatorLog = typeof newsAggregatorLog.$inferSelect;
export type InsertNewsAggregatorLog = typeof newsAggregatorLog.$inferInsert;
