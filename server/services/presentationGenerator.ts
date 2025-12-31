import { invokeLLM } from "../_core/llm";
import { createSlides } from "../db";

export interface GeneratedSlide {
  slideNumber: number;
  title: string;
  content: string;
  notes: string;
  layout: string;
}

export interface PresentationOutline {
  title: string;
  slides: GeneratedSlide[];
}

/**
 * Generate a presentation outline from user input using OpenAI
 */
export async function generatePresentationOutline(
  userInput: string,
  maxSlides: number = 12
): Promise<PresentationOutline> {
  const systemPrompt = `You are an expert presentation designer. Generate a professional presentation outline based on the user's input.

IMPORTANT CONSTRAINTS:
- Maximum ${maxSlides} slides
- Each slide must have a clear title and concise content
- Include speaker notes for each slide
- Use professional, engaging language
- Structure should be: Title Slide → Content Slides → Conclusion

Return ONLY valid JSON in this exact format:
{
  "title": "Presentation Title",
  "slides": [
    {
      "slideNumber": 1,
      "title": "Slide Title",
      "content": "Main content points (bullet points or short paragraphs)",
      "notes": "Speaker notes for this slide",
      "layout": "title-content"
    }
  ]
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `Create a presentation from this input:\n\n${userInput}`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "presentation_outline",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              slides: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    slideNumber: { type: "integer" },
                    title: { type: "string" },
                    content: { type: "string" },
                    notes: { type: "string" },
                    layout: { type: "string" },
                  },
                  required: ["slideNumber", "title", "content", "notes", "layout"],
                },
              },
            },
            required: ["title", "slides"],
          },
        },
      },
    });

    const messageContent = response.choices[0]?.message.content;
    if (!messageContent || typeof messageContent !== "string") {
      throw new Error("No response from LLM");
    }

    const parsed = JSON.parse(messageContent);

    // Enforce max slides limit
    if (parsed.slides.length > maxSlides) {
      parsed.slides = parsed.slides.slice(0, maxSlides);
    }

    return parsed as PresentationOutline;
  } catch (error) {
    console.error("Error generating presentation outline:", error);
    throw new Error("Failed to generate presentation outline");
  }
}

/**
 * Create slides in the database from a generated outline
 */
export async function createPresentationSlides(
  presentationId: number,
  outline: PresentationOutline
): Promise<void> {
  const slidesData = outline.slides.map((slide) => ({
    slideNumber: slide.slideNumber,
    title: slide.title,
    content: slide.content,
    notes: slide.notes,
    layout: slide.layout || "title-content",
  }));

  await createSlides(presentationId, slidesData);
}

/**
 * Summarize meeting minutes or file content
 */
export async function summarizeContent(content: string): Promise<string> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert at summarizing meeting minutes and documents. Extract key points and create a concise summary suitable for a presentation outline.",
      },
      {
        role: "user",
        content: `Summarize this content for a presentation:\n\n${content}`,
      },
    ],
  });

  const messageContent = response.choices[0]?.message.content;
  if (typeof messageContent === "string") {
    return messageContent;
  }
  return "";
}
