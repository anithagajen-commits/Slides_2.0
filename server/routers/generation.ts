import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generatePresentationOutline, createPresentationSlides, summarizeContent } from "../services/presentationGenerator";
import * as db from "../db";

export const generationRouter = router({
  /**
   * Generate a presentation from user input (voice, text, or file)
   */
  generatePresentation: protectedProcedure
    .input(
      z.object({
        presentationId: z.number(),
        content: z.string().min(10),
        contentType: z.enum(["voice", "text", "file"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Summarize content if it's from a file or voice
        let processedContent = input.content;
        if (input.contentType === "file" || input.contentType === "voice") {
          processedContent = await summarizeContent(input.content);
        }

        // Generate presentation outline
        const outline = await generatePresentationOutline(processedContent, 12);

        // Create slides in database
        await createPresentationSlides(input.presentationId, outline);

        // Update presentation status
        await db.updatePresentation(input.presentationId, {
          status: "generated",
          slideCount: outline.slides.length,
          title: outline.title,
        });

        return {
          success: true,
          slideCount: outline.slides.length,
          title: outline.title,
        };
      } catch (error) {
        console.error("Error generating presentation:", error);
        throw new Error("Failed to generate presentation");
      }
    }),

  /**
   * Summarize content from meeting minutes or files
   */
  summarizeContent: protectedProcedure
    .input(z.object({ content: z.string().min(10) }))
    .mutation(async ({ input }) => {
      try {
        const summary = await summarizeContent(input.content);
        return { summary };
      } catch (error) {
        console.error("Error summarizing content:", error);
        throw new Error("Failed to summarize content");
      }
    }),
});
