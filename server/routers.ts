import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { scrapeDiarioOficial } from "./legislation-scraper";
import { notifyOwner } from "./_core/notification";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  residents: router({
    create: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        phone: z.string().optional(),
        address: z.string().optional(),
        cpf: z.string().optional(),
        consentLgpd: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        return await db.createResident(input);
      }),
    list: protectedProcedure.query(async () => {
      return await db.getAllResidents();
    }),
  }),

  news: router({
    listPublished: publicProcedure.query(async () => {
      return await db.getPublishedNews();
    }),
    listUnified: publicProcedure.query(async () => {
      // Buscar notícias manuais publicadas
      const manualNews = await db.getPublishedNews();
      // Buscar notícias agregadas aprovadas
      const aggregatedNews = await db.getApprovedAggregatedNews();
      
      // Transformar notícias agregadas para o formato unificado
      const transformedAggregated = aggregatedNews.map((news: any) => ({
        ...news,
        type: 'aggregated' as const,
        content: news.summary, // Usar summary como content
        coverImage: news.imageUrl,
      }));
      
      // Transformar notícias manuais para o formato unificado
      const transformedManual = manualNews.map((news: any) => ({
        ...news,
        type: 'manual' as const,
      }));
      
      // Unir e ordenar por data de publicação (mais recente primeiro)
      const unified = [...transformedManual, ...transformedAggregated].sort((a, b) => {
        const dateA = new Date(a.publishedAt || 0).getTime();
        const dateB = new Date(b.publishedAt || 0).getTime();
        return dateB - dateA;
      });
      
      return unified;
    }),
    listAll: protectedProcedure.query(async () => {
      return await db.getAllNews();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        summary: z.string().optional(),
        coverImage: z.string().optional(),
        externalLink: z.string().optional(),
        additionalImages: z.array(z.string()).optional(),
        published: z.boolean().default(false),
      }))
      .mutation(async ({ input, ctx }) => {
        const { additionalImages, ...newsData } = input;
        const result = await db.createNews({
          ...newsData,
          additionalImagesJson: additionalImages && additionalImages.length > 0 
            ? JSON.stringify(additionalImages) 
            : null,
          authorId: ctx.user.id,
          publishedAt: input.published ? new Date() : null,
        });
        
        return result;
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        summary: z.string().optional(),
        coverImage: z.string().optional(),
        externalLink: z.string().optional(),
        published: z.boolean().optional(),
        additionalImages: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, additionalImages, ...updates } = input;
        const finalUpdates: any = { ...updates };
        if (updates.published) {
          finalUpdates.publishedAt = new Date();
        }
        
        // Atualizar imagens adicionais se fornecidas
        if (additionalImages !== undefined) {
          finalUpdates.additionalImagesJson = additionalImages.length > 0 
            ? JSON.stringify(additionalImages) 
            : null;
        }
        
        return await db.updateNews(id, finalUpdates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteNews(input.id);
      }),
    togglePublish: protectedProcedure
      .input(z.object({ 
        id: z.number(),
        published: z.boolean()
      }))
      .mutation(async ({ input }) => {
        const updates: any = { 
          published: input.published,
          publishedAt: input.published ? new Date() : null
        };
        return await db.updateNews(input.id, updates);
      }),
  }),

  albums: router({
    listPublished: publicProcedure.query(async () => {
      return await db.getPublishedAlbums();
    }),
    listAll: protectedProcedure.query(async () => {
      return await db.getAllAlbums();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        coverImageUrl: z.string().optional(),
        published: z.boolean().default(true),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createAlbum({
          ...input,
          createdBy: ctx.user.id,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        coverImageUrl: z.string().optional(),
        published: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateAlbum(id, updates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteAlbum(input.id);
      }),
    getMedia: publicProcedure
      .input(z.object({ albumId: z.number() }))
      .query(async ({ input }) => {
        return await db.getMediaByAlbum(input.albumId);
      }),
  }),

  media: router({
    list: publicProcedure
      .input(z.object({
        type: z.enum(["image", "video"]).optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllMedia(input?.type);
      }),
    create: protectedProcedure
      .input(z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        type: z.enum(["image", "video"]),
        url: z.string(),
        thumbnailUrl: z.string().optional(),
        albumId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createMedia({
          ...input,
          uploadedBy: ctx.user.id,
        });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteMedia(input.id);
      }),
    uploadImage: protectedProcedure
      .input(z.object({
        filename: z.string(),
        data: z.string(), // base64 data URL
        contentType: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Extrair dados base64
        const base64Data = input.data.split(',')[1];
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Gerar nome de arquivo único
        const timestamp = Date.now();
        const randomSuffix = Math.random().toString(36).substring(7);
        const extension = input.filename.split('.').pop();
        const fileKey = `uploads/${ctx.user.id}/${timestamp}-${randomSuffix}.${extension}`;
        
        // Upload para S3
        const { url } = await storagePut(fileKey, buffer, input.contentType);
        
        return { url };
      }),
  }),

  legislation: router({
    listPublished: publicProcedure.query(async () => {
      return await db.getPublishedLegislation();
    }),
    listAll: protectedProcedure.query(async () => {
      return await db.getAllLegislation();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        category: z.enum([
          "lei_municipal",
          "diario_oficial",
          "ldo",
          "loa",
          "conselho_gestor",
          "direitos_moradores",
          "obrigacoes_prefeitura",
          "outras"
        ]),
        documentUrl: z.string().optional(),
        externalLink: z.string().optional(),
        referenceNumber: z.string().optional(),
        publishDate: z.string().optional(),
        published: z.boolean().default(true),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createLegislation({
          ...input,
          publishDate: input.publishDate ? new Date(input.publishDate) : null,
          addedBy: ctx.user.id,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        category: z.enum([
          "lei_municipal",
          "diario_oficial",
          "ldo",
          "loa",
          "conselho_gestor",
          "direitos_moradores",
          "obrigacoes_prefeitura",
          "outras"
        ]).optional(),
        documentUrl: z.string().optional(),
        externalLink: z.string().optional(),
        referenceNumber: z.string().optional(),
        publishDate: z.string().optional(),
        published: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, publishDate, ...updates } = input;
        const finalUpdates: any = { ...updates };
        if (publishDate) {
          finalUpdates.publishDate = new Date(publishDate);
        }
        return await db.updateLegislation(id, finalUpdates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteLegislation(input.id);
      }),
    scrape: protectedProcedure
      .mutation(async () => {
        return await scrapeDiarioOficial();
      }),
  }),

  events: router({
    listUpcoming: publicProcedure.query(async () => {
      return await db.getUpcomingEvents();
    }),
    listAll: protectedProcedure.query(async () => {
      return await db.getAllEvents();
    }),
  }),

  announcements: router({
    listActive: publicProcedure.query(async () => {
      return await db.getActiveAnnouncements();
    }),
    listAll: protectedProcedure.query(async () => {
      return await db.getAllAnnouncements();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        type: z.enum(["info", "warning", "urgent"]),
        expiresAt: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const result = await db.createAnnouncement({
          ...input,
          expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
          createdBy: ctx.user.id,
        });
        
        // Notificar owner sobre novo aviso
        const typeLabels = {
          info: "Informa\u00e7\u00e3o",
          warning: "Aten\u00e7\u00e3o",
          urgent: "Urgente"
        };
        
        try {
          await notifyOwner({
            title: `Novo Aviso Cadastrado: ${input.title}`,
            content: `Tipo: ${typeLabels[input.type]}\n\nT\u00edtulo: ${input.title}\n\nConte\u00fado: ${input.content}${input.expiresAt ? `\n\nExpira em: ${new Date(input.expiresAt).toLocaleString("pt-BR")}` : ""}\n\nCadastrado por: ${ctx.user.name || ctx.user.email || "Gestor"}`
          });
        } catch (error) {
          console.error("Erro ao enviar notifica\u00e7\u00e3o:", error);
          // N\u00e3o falhar a cria\u00e7\u00e3o do aviso se a notifica\u00e7\u00e3o falhar
        }
        
        return result;
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        type: z.enum(["info", "warning", "urgent"]).optional(),
        expiresAt: z.string().optional().nullable(),
      }))
      .mutation(async ({ input }) => {
        const { id, expiresAt, ...updates } = input;
        const finalUpdates: any = { ...updates };
        if (expiresAt !== undefined) {
          finalUpdates.expiresAt = expiresAt ? new Date(expiresAt) : null;
        }
        return await db.updateAnnouncement(id, finalUpdates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteAnnouncement(input.id);
      }),
  }),

  newsTopics: router({
    listAll: protectedProcedure.query(async () => {
      return await db.getAllNewsTopics();
    }),
    listActive: publicProcedure.query(async () => {
      return await db.getActiveNewsTopics();
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        keywords: z.string(), // JSON string
        description: z.string().optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createNewsTopic(input);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        keywords: z.string().optional(),
        description: z.string().optional(),
        active: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateNewsTopic(id, updates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteNewsTopic(input.id);
      }),
  }),

  aggregatedNews: router({
    listAll: protectedProcedure.query(async () => {
      return await db.getAllAggregatedNews();
    }),
    listApproved: publicProcedure.query(async () => {
      return await db.getApprovedAggregatedNews();
    }),
    listFeatured: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getFeaturedAggregatedNews(input.limit);
      }),
    listByTopic: publicProcedure
      .input(z.object({ topicId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAggregatedNewsByTopic(input.topicId);
      }),
    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.updateAggregatedNews(input.id, { approved: true });
      }),
    toggleFeatured: protectedProcedure
      .input(z.object({ id: z.number(), featured: z.boolean() }))
      .mutation(async ({ input }) => {
        return await db.updateAggregatedNews(input.id, { featured: input.featured });
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteAggregatedNews(input.id);
      }),
    runAggregator: protectedProcedure
      .input(z.object({ topicId: z.number().optional() }))
      .mutation(async ({ input }) => {
        const { runNewsAggregator } = await import("./newsAggregator");
        const result = await runNewsAggregator(input.topicId);
        return result;
      }),
  }),

  aggregatorLogs: router({
    listRecent: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getRecentAggregatorLogs(input.limit);
      }),
  }),

  usefulLinks: router({
    listAll: publicProcedure.query(async () => {
      return await db.getAllUsefulLinks();
    }),
    listFeatured: publicProcedure.query(async () => {
      return await db.getFeaturedUsefulLinks();
    }),
    listByCategory: publicProcedure
      .input(z.object({ category: z.enum(["coleta_lixo", "saude", "educacao", "transporte", "documentos", "outros"]) }))
      .query(async ({ input }) => {
        return await db.getUsefulLinksByCategory(input.category);
      }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        url: z.string(),
        category: z.enum(["coleta_lixo", "saude", "educacao", "transporte", "documentos", "outros"]),
        icon: z.string().optional(),
        featured: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createUsefulLink(input);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        url: z.string().optional(),
        category: z.enum(["coleta_lixo", "saude", "educacao", "transporte", "documentos", "outros"]).optional(),
        icon: z.string().optional(),
        featured: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateUsefulLink(id, updates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteUsefulLink(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
