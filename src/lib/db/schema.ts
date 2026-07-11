import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const planEnum = pgEnum("plan", ["trial", "essential", "premium"]);
export const mediaTypeEnum = pgEnum("media_type", ["photo", "video"]);
export const mediaStatusEnum = pgEnum("media_status", [
  "pending",
  "approved",
  "hidden",
  "reported",
]);

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  eventDate: timestamp("event_date"),
  description: text("description"),
  ownerId: text("owner_id").notNull(),
  plan: planEnum("plan").default("trial").notNull(),
  uploadLimit: integer("upload_limit").default(50).notNull(),
  videoLimitGb: integer("video_limit_gb").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  accentColor: text("accent_color").default("#b45309").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const media = pgTable("media", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  type: mediaTypeEnum("type").notNull(),
  status: mediaStatusEnum("status").default("approved").notNull(),
  storageKey: text("storage_key").notNull(),
  originalFilename: text("original_filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  guestName: text("guest_name"),
  message: text("message"),
  takenAt: timestamp("taken_at"),
  isBlurry: boolean("is_blurry").default(false).notNull(),
  duplicateGroupId: text("duplicate_group_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const guestMessages = pgTable("guest_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  guestName: text("guest_name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Media = typeof media.$inferSelect;
export type GuestMessage = typeof guestMessages.$inferSelect;
