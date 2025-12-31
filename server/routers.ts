import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { generationRouter } from "./routers/generation";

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

  presentations: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserPresentations(ctx.user.id)
    ),
    
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) =>
        db.getPresentationWithSlides(input.id)
      ),
    
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        inputType: z.enum(["voice", "text", "file"]),
        inputContent: z.string(),
      }))
      .mutation(({ ctx, input }) =>
        db.createPresentation(ctx.user.id, input)
      ),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        status: z.enum(["draft", "generated", "published"]).optional(),
        slideCount: z.number().optional(),
      }))
      .mutation(({ input }) =>
        db.updatePresentation(input.id, input)
      ),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deletePresentation(input.id)
      ),
  }),

  slides: router({
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(({ input }) =>
        db.updateSlide(input.id, input)
      ),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deleteSlide(input.id)
      ),
  }),

  templates: router({
    list: publicProcedure.query(() =>
      db.getActiveTemplates()
    ),
    
    upload: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        fileUrl: z.string(),
        fileKey: z.string(),
      }))
      .mutation(({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.createTemplate({ ...input, uploadedBy: ctx.user.id });
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return db.deleteTemplate(input.id);
      }),
  }),

  shares: router({
    create: protectedProcedure
      .input(z.object({
        presentationId: z.number(),
        sharedWith: z.string().optional(),
        shareType: z.enum(["email", "sharepoint", "link"]),
        message: z.string().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.createShare({ ...input, sharedBy: ctx.user.id })
      ),
    
    getHistory: protectedProcedure
      .input(z.object({ presentationId: z.number() }))
      .query(({ input }) =>
        db.getPresentationShares(input.presentationId)
      ),
  }),

  generation: generationRouter,
});

export type AppRouter = typeof appRouter;
