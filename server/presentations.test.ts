import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as db from "./db";

describe("Presentation Database Operations", () => {
  let testUserId = 1;
  let testPresentationId: number;

  it("should create a presentation", async () => {
    const result = await db.createPresentation(testUserId, {
      title: "Test Presentation",
      description: "A test presentation",
      inputType: "text",
      inputContent: "This is test content",
    });

    expect(result).toBeDefined();
  });

  it("should retrieve user presentations", async () => {
    const presentations = await db.getUserPresentations(testUserId);
    expect(Array.isArray(presentations)).toBe(true);
    expect(presentations.length).toBeGreaterThan(0);
    testPresentationId = presentations[0].id;
  });

  it("should get presentation with slides", async () => {
    const data = await db.getPresentationWithSlides(testPresentationId);
    expect(data).toBeDefined();
    expect(data.presentation).toBeDefined();
    expect(Array.isArray(data.slides)).toBe(true);
  });

  it("should update presentation", async () => {
    await db.updatePresentation(testPresentationId, {
      title: "Updated Test Presentation",
      status: "generated",
    });

    const data = await db.getPresentationWithSlides(testPresentationId);
    expect(data.presentation.title).toBe("Updated Test Presentation");
    expect(data.presentation.status).toBe("generated");
  });

  it("should create slides for a presentation", async () => {
    const slides = [
      {
        slideNumber: 1,
        title: "Title Slide",
        content: "Welcome to the presentation",
        layout: "title-content",
      },
      {
        slideNumber: 2,
        title: "Content Slide",
        content: "This is the main content",
        layout: "title-content",
      },
    ];

    await db.createSlides(testPresentationId, slides);

    const data = await db.getPresentationWithSlides(testPresentationId);
    expect(data.slides.length).toBe(2);
    expect(data.slides[0].title).toBe("Title Slide");
  });

  it("should update a slide", async () => {
    const data = await db.getPresentationWithSlides(testPresentationId);
    const slideId = data.slides[0].id;

    await db.updateSlide(slideId, {
      content: "Updated slide content",
    });

    const updatedData = await db.getPresentationWithSlides(testPresentationId);
    expect(updatedData.slides[0].content).toBe("Updated slide content");
  });

  it("should delete a slide", async () => {
    const data = await db.getPresentationWithSlides(testPresentationId);
    const slideId = data.slides[0].id;

    await db.deleteSlide(slideId);

    const updatedData = await db.getPresentationWithSlides(testPresentationId);
    expect(updatedData.slides.length).toBe(1);
  });

  it("should get active templates", async () => {
    const templates = await db.getActiveTemplates();
    expect(Array.isArray(templates)).toBe(true);
  });

  it("should create a share record", async () => {
    await db.createShare({
      presentationId: testPresentationId,
      sharedBy: testUserId,
      shareType: "email",
      sharedWith: "test@example.com",
      message: "Check out this presentation",
    });

    const shares = await db.getPresentationShares(testPresentationId);
    expect(shares.length).toBeGreaterThan(0);
    expect(shares[0].shareType).toBe("email");
  });

  it("should delete a presentation", async () => {
    await db.deletePresentation(testPresentationId);

    const presentations = await db.getUserPresentations(testUserId);
    const deleted = presentations.find((p) => p.id === testPresentationId);
    expect(deleted).toBeUndefined();
  });
});
