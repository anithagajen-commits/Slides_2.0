import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, presentations, slides, templates, shares, InsertPresentation, InsertSlide, InsertTemplate, InsertShare } from "../drizzle/schema";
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
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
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

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Presentation queries
export async function createPresentation(userId: number, data: Omit<InsertPresentation, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(presentations).values({
    ...data,
    userId,
  });
  
  // Get the created presentation
  const created = await db
    .select()
    .from(presentations)
    .where(eq(presentations.userId, userId))
    .orderBy(presentations.createdAt)
    .limit(1);
  
  return created[0] || result;
}

export async function getUserPresentations(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(presentations).where(eq(presentations.userId, userId));
}

export async function getPresentationWithSlides(presentationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const presentation = await db.select().from(presentations).where(eq(presentations.id, presentationId)).limit(1);
  const slidesList = await db.select().from(slides).where(eq(slides.presentationId, presentationId));
  
  return { presentation: presentation[0], slides: slidesList };
}

export async function updatePresentation(presentationId: number, data: Partial<InsertPresentation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(presentations).set(data).where(eq(presentations.id, presentationId));
}

export async function deletePresentation(presentationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(slides).where(eq(slides.presentationId, presentationId));
  return db.delete(presentations).where(eq(presentations.id, presentationId));
}

// Slide queries
export async function createSlides(presentationId: number, slidesList: Array<Omit<InsertSlide, 'presentationId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const slidesWithPresentationId = slidesList.map(slide => ({
    ...slide,
    presentationId,
  }));
  
  return db.insert(slides).values(slidesWithPresentationId);
}

export async function updateSlide(slideId: number, data: Partial<InsertSlide>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(slides).set(data).where(eq(slides.id, slideId));
}

export async function deleteSlide(slideId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(slides).where(eq(slides.id, slideId));
}

// Template queries
export async function getActiveTemplates() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(templates).where(eq(templates.isActive, true));
}

export async function createTemplate(data: InsertTemplate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(templates).values(data);
}

export async function deleteTemplate(templateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.delete(templates).where(eq(templates.id, templateId));
}

// Share queries
export async function createShare(data: InsertShare) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(shares).values(data);
}

export async function getPresentationShares(presentationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(shares).where(eq(shares.presentationId, presentationId));
}
