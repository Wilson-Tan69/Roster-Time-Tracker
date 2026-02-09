import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal, time, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === ENUMS ===
export const userRoleEnum = z.enum(["staff", "manager", "admin"]);
export const staffCategoryEnum = z.enum(["pharmacist", "pharmacy_assistant", "delivery_admin"]);
export const shiftStatusEnum = z.enum(["scheduled", "completed", "cancelled"]);
export const clockTypeEnum = z.enum(["clock_in", "clock_out"]);

// === TABLES ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(), // Hashed
  fullName: text("full_name").notNull(),
  role: text("role").$type<z.infer<typeof userRoleEnum>>().default("staff").notNull(),
  category: text("category").$type<z.infer<typeof staffCategoryEnum>>().default("pharmacy_assistant").notNull(),
  baseRate: decimal("base_rate", { precision: 10, scale: 2 }).default("0.00").notNull(),
  pinCode: text("pin_code"), // For quick clock-in if needed
  isActive: boolean("is_active").default(true).notNull(),
});

export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  geofenceRadius: integer("geofence_radius").default(100).notNull(), // meters
  timezone: text("timezone").default("Australia/Sydney").notNull(),
});

// Join table for User <-> Site (Many-to-Many)
export const userSites = pgTable("user_sites", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  siteId: integer("site_id").notNull(),
  isHomeSite: boolean("is_home_site").default(false),
});

export const payrollSettings = pgTable("payroll_settings", {
  id: serial("id").primaryKey(),
  // Multipliers
  earlyMorningRate: decimal("early_morning_rate", { precision: 4, scale: 2 }).default("1.50").notNull(),
  eveningRate: decimal("evening_rate", { precision: 4, scale: 2 }).default("1.25").notNull(),
  lateEveningRate: decimal("late_evening_rate", { precision: 4, scale: 2 }).default("1.50").notNull(),
  saturdayRate: decimal("saturday_rate", { precision: 4, scale: 2 }).default("1.25").notNull(),
  sundayRate: decimal("sunday_rate", { precision: 4, scale: 2 }).default("1.50").notNull(),
  publicHolidayRate: decimal("public_holiday_rate", { precision: 4, scale: 2 }).default("2.25").notNull(),
  
  // Time Thresholds (stored as HH:mm string)
  earlyMorningStart: text("early_morning_start").default("07:00").notNull(),
  dayStart: text("day_start").default("08:00").notNull(),
  eveningStart: text("evening_start").default("19:00").notNull(),
  lateEveningStart: text("late_evening_start").default("21:00").notNull(),
  
  // Break Rules
  breakDuration: integer("break_duration").default(30).notNull(), // minutes
  breakThreshold: decimal("break_threshold", { precision: 4, scale: 2 }).default("5.00").notNull(), // hours
});

export const publicHolidays = pgTable("public_holidays", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(), // YYYY-MM-DD
  name: text("name").notNull(),
  rateMultiplier: decimal("rate_multiplier", { precision: 4, scale: 2 }), // Optional override
});

export const shifts = pgTable("shifts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  siteId: integer("site_id").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status").$type<z.infer<typeof shiftStatusEnum>>().default("scheduled").notNull(),
  notes: text("notes"),
});

export const clockEvents = pgTable("clock_events", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  shiftId: integer("shift_id"), // Optional linking to scheduled shift
  siteId: integer("site_id").notNull(), // Site they are clocking into
  type: text("type").$type<z.infer<typeof clockTypeEnum>>().notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  accuracy: integer("accuracy"), // meters
  distanceToSite: integer("distance_to_site"), // meters
  isWithinGeofence: boolean("is_within_geofence").default(false),
  deviceInfo: text("device_info"),
});

// === RELATIONS ===
export const usersRelations = relations(users, ({ many }) => ({
  shifts: many(shifts),
  clockEvents: many(clockEvents),
  sites: many(userSites),
}));

export const sitesRelations = relations(sites, ({ many }) => ({
  shifts: many(shifts),
  users: many(userSites),
}));

export const shiftsRelations = relations(shifts, ({ one }) => ({
  user: one(users, {
    fields: [shifts.userId],
    references: [users.id],
  }),
  site: one(sites, {
    fields: [shifts.siteId],
    references: [sites.id],
  }),
}));

// === SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true });
export const insertShiftSchema = createInsertSchema(shifts).omit({ id: true });
export const insertClockEventSchema = createInsertSchema(clockEvents).omit({ id: true, timestamp: true });
export const insertPayrollSettingsSchema = createInsertSchema(payrollSettings).omit({ id: true });
export const insertPublicHolidaySchema = createInsertSchema(publicHolidays).omit({ id: true });

// === TYPES ===
export type User = typeof users.$inferSelect;
export type Site = typeof sites.$inferSelect;
export type Shift = typeof shifts.$inferSelect;
export type ClockEvent = typeof clockEvents.$inferSelect;
export type PayrollSettings = typeof payrollSettings.$inferSelect;
export type PublicHoliday = typeof publicHolidays.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertSite = z.infer<typeof insertSiteSchema>;
export type InsertShift = z.infer<typeof insertShiftSchema>;
export type InsertClockEvent = z.infer<typeof insertClockEventSchema>;
