import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, usefulLinks, InsertUsefulLink, residents, InsertResident, news, InsertNews, media, InsertMedia, legislation, InsertLegislation, events, announcements, newsImages, InsertNewsImage, albums, InsertAlbum, newsTopics, InsertNewsTopic, aggregatedNews, InsertAggregatedNews, newsAggregatorLog, InsertNewsAggregatorLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    // Lista de e-mails dos gestores pré-cadastrados
    const adminEmails = [
      'jefferson905510@gmail.com',
      'jessicamorais110812@gmail.com',
      'fryda29lll@gmail.com',
      'ebnzeus@gmail.com' // Desenvolvedor
    ];
    
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    } else if (user.email && adminEmails.includes(user.email.toLowerCase())) {
      // Promover gestores pré-cadastrados a admin automaticamente
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Residents helpers
export async function createResident(resident: InsertResident) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const values: InsertResident = {
    ...resident,
    consentDate: resident.consentLgpd ? new Date() : null,
  };

  const result = await db.insert(residents).values(values);
  return result;
}

export async function getAllResidents() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(residents).orderBy(residents.createdAt);
}

// News helpers
export async function createNews(newsItem: InsertNews) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.insert(news).values(newsItem);
}

export async function getPublishedNews() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(news).where(eq(news.published, true)).orderBy(desc(news.publishedAt));
}

export async function getAllNews() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(news).orderBy(desc(news.createdAt));
}

export async function updateNews(id: number, updates: Partial<InsertNews>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.update(news).set(updates).where(eq(news.id, id));
}

export async function deleteNews(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(news).where(eq(news.id, id));
}

// Albums helpers
export async function createAlbum(album: InsertAlbum) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.insert(albums).values(album);
}

export async function getAllAlbums() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(albums).orderBy(desc(albums.createdAt));
}

export async function getPublishedAlbums() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(albums).where(eq(albums.published, true)).orderBy(desc(albums.createdAt));
}

export async function updateAlbum(id: number, updates: Partial<InsertAlbum>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.update(albums).set(updates).where(eq(albums.id, id));
}

export async function deleteAlbum(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Deletar todas as mídias do álbum primeiro
  await db.delete(media).where(eq(media.albumId, id));
  // Deletar o álbum
  return await db.delete(albums).where(eq(albums.id, id));
}

// Media helpers
export async function createMedia(mediaItem: InsertMedia) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.insert(media).values(mediaItem);
}

export async function getAllMedia(type?: "image" | "video", albumId?: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }
  
  if (type && albumId !== undefined) {
    return await db.select().from(media)
      .where(and(eq(media.type, type), eq(media.albumId, albumId)))
      .orderBy(desc(media.createdAt));
  } else if (type) {
    return await db.select().from(media)
      .where(eq(media.type, type))
      .orderBy(desc(media.createdAt));
  } else if (albumId !== undefined) {
    return await db.select().from(media)
      .where(eq(media.albumId, albumId))
      .orderBy(desc(media.createdAt));
  }
  
  return await db.select().from(media).orderBy(desc(media.createdAt));
}

export async function getMediaByAlbum(albumId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(media).where(eq(media.albumId, albumId)).orderBy(desc(media.createdAt));
}

export async function deleteMedia(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(media).where(eq(media.id, id));
}

// Legislation helpers
export async function createLegislation(legislationItem: InsertLegislation) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.insert(legislation).values(legislationItem);
}

export async function getPublishedLegislation() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(legislation).where(eq(legislation.published, true)).orderBy(legislation.createdAt);
}

export async function getAllLegislation() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(legislation).orderBy(legislation.createdAt);
}

export async function updateLegislation(id: number, updates: Partial<InsertLegislation>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.update(legislation).set(updates).where(eq(legislation.id, id));
}

export async function deleteLegislation(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(legislation).where(eq(legislation.id, id));
}

// Events helpers
export async function getUpcomingEvents() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const now = new Date();
  return await db.select().from(events)
    .where(eq(events.published, true))
    .orderBy(events.eventDate);
}

export async function getAllEvents() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(events).orderBy(events.eventDate);
}

// Announcements helpers
export async function getActiveAnnouncements() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const now = new Date();
  return await db.select().from(announcements)
    .where(eq(announcements.published, true))
    .orderBy(announcements.createdAt);
}

export async function getAllAnnouncements() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(announcements).orderBy(announcements.createdAt);
}

export async function createAnnouncement(data: { title: string; content: string; type: "info" | "warning" | "urgent"; expiresAt: Date | null; createdBy: number }) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(announcements).values({
    title: data.title,
    content: data.content,
    type: data.type,
    expiresAt: data.expiresAt,
    createdBy: data.createdBy,
    published: true,
  });
  return result;
}

export async function updateAnnouncement(id: number, data: Partial<{ title: string; content: string; type: "info" | "warning" | "urgent"; expiresAt: Date | null }>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.update(announcements).set(data).where(eq(announcements.id, id));
}

export async function deleteAnnouncement(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(announcements).where(eq(announcements.id, id));
}

// NewsImages helpers
export async function addNewsImage(newsImage: InsertNewsImage) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.insert(newsImages).values(newsImage);
}

export async function getNewsImages(newsId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(newsImages).where(eq(newsImages.newsId, newsId)).orderBy(newsImages.order);
}

export async function deleteNewsImage(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(newsImages).where(eq(newsImages.id, id));
}

export async function deleteAllNewsImages(newsId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(newsImages).where(eq(newsImages.newsId, newsId));
}

// ==================== USEFUL LINKS ====================

export async function createUsefulLink(link: InsertUsefulLink) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.insert(usefulLinks).values(link);
  return result;
}

export async function getAllUsefulLinks() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(usefulLinks).orderBy(desc(usefulLinks.createdAt));
}

export async function getFeaturedUsefulLinks() {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(usefulLinks).where(eq(usefulLinks.featured, 1)).orderBy(desc(usefulLinks.createdAt));
}

export async function getUsefulLinksByCategory(category: "coleta_lixo" | "saude" | "educacao" | "transporte" | "documentos" | "outros") {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.select().from(usefulLinks).where(eq(usefulLinks.category, category)).orderBy(desc(usefulLinks.createdAt));
}

export async function getUsefulLinkById(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const result = await db.select().from(usefulLinks).where(eq(usefulLinks.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUsefulLink(id: number, link: Partial<InsertUsefulLink>) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.update(usefulLinks).set(link).where(eq(usefulLinks.id, id));
}

export async function deleteUsefulLink(id: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  return await db.delete(usefulLinks).where(eq(usefulLinks.id, id));
}


// ============================================================================
// NEWS TOPICS (Temas de Monitoramento)
// ============================================================================

export async function createNewsTopic(topic: InsertNewsTopic) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(newsTopics).values(topic);
  return result;
}

export async function getAllNewsTopics() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(newsTopics).orderBy(desc(newsTopics.createdAt));
}

export async function getActiveNewsTopics() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(newsTopics).where(eq(newsTopics.active, true));
}

export async function updateNewsTopic(id: number, updates: Partial<InsertNewsTopic>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(newsTopics).set(updates).where(eq(newsTopics.id, id));
}

export async function deleteNewsTopic(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(newsTopics).where(eq(newsTopics.id, id));
}

// ============================================================================
// AGGREGATED NEWS (Notícias Agregadas)
// ============================================================================

export async function createAggregatedNews(newsItem: InsertAggregatedNews) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(aggregatedNews).values(newsItem);
  return result;
}

export async function getAggregatedNewsByHash(contentHash: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(aggregatedNews).where(eq(aggregatedNews.contentHash, contentHash)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getAllAggregatedNews() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(aggregatedNews).orderBy(desc(aggregatedNews.createdAt));
}

export async function getApprovedAggregatedNews() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(aggregatedNews)
    .where(eq(aggregatedNews.approved, true))
    .orderBy(desc(aggregatedNews.publishedAt));
}

export async function getFeaturedAggregatedNews(limit: number = 5) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(aggregatedNews)
    .where(and(eq(aggregatedNews.approved, true), eq(aggregatedNews.featured, true)))
    .orderBy(desc(aggregatedNews.publishedAt))
    .limit(limit);
}

export async function getAggregatedNewsByTopic(topicId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(aggregatedNews)
    .where(and(eq(aggregatedNews.topicId, topicId), eq(aggregatedNews.approved, true)))
    .orderBy(desc(aggregatedNews.publishedAt));
}

export async function updateAggregatedNews(id: number, updates: Partial<InsertAggregatedNews>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(aggregatedNews).set(updates).where(eq(aggregatedNews.id, id));
}

export async function deleteAggregatedNews(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(aggregatedNews).where(eq(aggregatedNews.id, id));
}

// ============================================================================
// NEWS AGGREGATOR LOG
// ============================================================================

export async function createAggregatorLog(log: InsertNewsAggregatorLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(newsAggregatorLog).values(log);
  return result;
}

export async function getRecentAggregatorLogs(limit: number = 20) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(newsAggregatorLog)
    .orderBy(desc(newsAggregatorLog.createdAt))
    .limit(limit);
}
