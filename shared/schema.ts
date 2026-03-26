import { z } from "zod";
export * from "./schema";

export const paymentFormSchema = z.object({
  fullName: z.string().min(1, "Full Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone Number is required"),
  companyName: z.string().min(1, "Company Name is required"),
  billingAddress: z.string().min(1, "Billing Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z.string().min(1, "Pincode is required"),
  country: z.string().min(1, "Country is required"),
  gstNumber: z.string().optional(),
  planName: z.enum(["Starter", "Professional"]),
});

export type PaymentForm = z.infer<typeof paymentFormSchema>;

export const paymentRecordSchema = paymentFormSchema.extend({
  paymentId: z.string(),
  orderId: z.string(),
  receiptId: z.string(),
  baseAmount: z.number(),
  gstAmount: z.number(),
  totalAmount: z.number(),
  paymentStatus: z.enum(["processing", "success", "failed"]),
  createdAt: z.string(),
});

export type PaymentRecord = z.infer<typeof paymentRecordSchema>;

export const revenueSummarySchema = z.object({
  totalRevenue: z.number(),
  monthlyRevenue: z.number(),
  mostPurchasedPlan: z.string(),
  totalGstCollected: z.number(),
  successRate: z.number(), // percentage
});

export type RevenueSummary = z.infer<typeof revenueSummarySchema>;
import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
