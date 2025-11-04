import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";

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
    listAll: protectedProcedure.query(async () => {
      return await db.getAllNews();
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        content: z.string(),
        summary: z.string().optional(),
        coverImage: z.string().optional(),
        published: z.boolean().default(false),
      }))
      .mutation(async ({ input, ctx }) => {
        return await db.createNews({
          ...input,
          authorId: ctx.user.id,
          publishedAt: input.published ? new Date() : null,
        });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        summary: z.string().optional(),
        coverImage: z.string().optional(),
        published: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        const finalUpdates: any = { ...updates };
        if (updates.published) {
          finalUpdates.publishedAt = new Date();
        }
        return await db.updateNews(id, finalUpdates);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteNews(input.id);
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
});

export type AppRouter = typeof appRouter;
