import { describe, it, expect } from "vitest";
import { generatePresentationOutline, summarizeContent } from "./presentationGenerator";

describe("Presentation Generator Service", () => {
  it("should generate a presentation outline from text input", async () => {
    const input = "Create a presentation about the benefits of renewable energy";

    const outline = await generatePresentationOutline(input, 12);

    expect(outline).toBeDefined();
    expect(outline.title).toBeDefined();
    expect(outline.title.length).toBeGreaterThan(0);
    expect(Array.isArray(outline.slides)).toBe(true);
    expect(outline.slides.length).toBeGreaterThan(0);
    expect(outline.slides.length).toBeLessThanOrEqual(12);
  });

  it("should enforce maximum 12 slides", async () => {
    const input = "Create a very detailed presentation with many topics";

    const outline = await generatePresentationOutline(input, 12);

    expect(outline.slides.length).toBeLessThanOrEqual(12);
  });

  it("should generate slides with required fields", async () => {
    const input = "Create a presentation about cloud computing";

    const outline = await generatePresentationOutline(input, 12);

    outline.slides.forEach((slide) => {
      expect(slide.slideNumber).toBeDefined();
      expect(typeof slide.slideNumber).toBe("number");
      expect(slide.title).toBeDefined();
      expect(slide.title.length).toBeGreaterThan(0);
      expect(slide.content).toBeDefined();
      expect(slide.content.length).toBeGreaterThan(0);
      expect(slide.notes).toBeDefined();
      expect(slide.layout).toBeDefined();
    });
  });

  it("should summarize content correctly", async () => {
    const content = `
      Meeting Notes - Q4 Planning
      
      Attendees: John, Sarah, Mike, Lisa
      
      Topics Discussed:
      1. Revenue targets for Q4 - aim for 15% growth
      2. New product launch scheduled for November
      3. Team expansion - hiring 5 new engineers
      4. Marketing campaign refresh needed
      5. Customer retention initiatives
      
      Action Items:
      - John to prepare revenue projections
      - Sarah to coordinate product launch timeline
      - Mike to post job openings
      - Lisa to develop retention strategy
      
      Next meeting: December 1st
    `;

    const summary = await summarizeContent(content);

    expect(summary).toBeDefined();
    expect(summary.length).toBeGreaterThan(0);
    expect(summary.toLowerCase()).toContain("q4");
  });

  it("should handle short content input", async () => {
    const input = "Quarterly business review";

    const outline = await generatePresentationOutline(input, 12);

    expect(outline.slides.length).toBeGreaterThan(0);
    expect(outline.slides.length).toBeLessThanOrEqual(12);
  });

  it("should generate unique slide numbers", async () => {
    const input = "Create a comprehensive presentation about digital transformation";

    const outline = await generatePresentationOutline(input, 12);

    const slideNumbers = outline.slides.map((s) => s.slideNumber);
    const uniqueNumbers = new Set(slideNumbers);

    expect(uniqueNumbers.size).toBe(slideNumbers.length);
  });
});
