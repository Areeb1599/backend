import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users (Agencies)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  agencyName: text("agency_name").notNull(),
  plan: text("plan", { enum: ["basic", "standard", "premium"] }).notNull().default("basic"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Clients
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Foreign key to users
  name: text("name").notNull(),
  businessType: text("business_type").notNull(),
  industry: text("industry").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Campaigns
export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull(), // Foreign key to clients
  product: text("product").notNull(),
  goal: text("goal").notNull(), // Leads or Sales
  generatedContent: jsonb("generated_content").notNull(), // Stores JSON result from OpenAI
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true, userId: true }); // userId set by server from token
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, createdAt: true, generatedContent: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;

// Campaign Generation Request
export const generateCampaignSchema = z.object({
  clientId: z.number(),
  product: z.string().min(1),
  goal: z.enum(["Leads", "Sales"]),
});

export type GenerateCampaignRequest = z.infer<typeof generateCampaignSchema>;

export * from "./models/chat";
