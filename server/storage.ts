import { db } from "./db";
import { 
  users, sites, shifts, clockEvents, payrollSettings, publicHolidays, userSites,
  type User, type InsertUser, type Site, type InsertSite, 
  type Shift, type InsertShift, type ClockEvent, type InsertClockEvent,
  type PayrollSettings, type PublicHoliday, type InsertPayrollSettingsSchema
} from "@shared/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;

  // Sites
  getSite(id: number): Promise<Site | undefined>;
  getSites(): Promise<Site[]>;
  createSite(site: InsertSite): Promise<Site>;

  // Shifts
  getShifts(query: { siteId?: number; startDate?: Date; endDate?: Date }): Promise<(Shift & { user: User; site: Site })[]>;
  createShift(shift: InsertShift): Promise<Shift>;
  updateShift(id: number, shift: Partial<InsertShift>): Promise<Shift | undefined>;
  deleteShift(id: number): Promise<void>;
  getShift(id: number): Promise<Shift | undefined>;

  // Clock Events
  createClockEvent(event: InsertClockEvent): Promise<ClockEvent>;
  getClockEvents(userId?: number): Promise<ClockEvent[]>;
  getLastClockEvent(userId: number): Promise<ClockEvent | undefined>;

  // Settings
  getPayrollSettings(): Promise<PayrollSettings | undefined>;
  updatePayrollSettings(settings: Partial<PayrollSettings>): Promise<PayrollSettings>;
  
  // Public Holidays
  getPublicHolidays(): Promise<PublicHoliday[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.fullName);
  }

  // Sites
  async getSite(id: number): Promise<Site | undefined> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    return site;
  }

  async getSites(): Promise<Site[]> {
    return await db.select().from(sites);
  }

  async createSite(site: InsertSite): Promise<Site> {
    const [newSite] = await db.insert(sites).values(site).returning();
    return newSite;
  }

  // Shifts
  async getShifts(query: { siteId?: number; startDate?: Date; endDate?: Date }): Promise<(Shift & { user: User; site: Site })[]> {
    let conditions = [];
    if (query.siteId) conditions.push(eq(shifts.siteId, query.siteId));
    if (query.startDate) conditions.push(gte(shifts.startTime, query.startDate));
    if (query.endDate) conditions.push(lte(shifts.endTime, query.endDate));

    return await db.query.shifts.findMany({
      where: conditions.length ? and(...conditions) : undefined,
      with: {
        user: true,
        site: true
      },
      orderBy: desc(shifts.startTime)
    });
  }

  async createShift(shift: InsertShift): Promise<Shift> {
    const [newShift] = await db.insert(shifts).values(shift).returning();
    return newShift;
  }

  async updateShift(id: number, update: Partial<InsertShift>): Promise<Shift | undefined> {
    const [updated] = await db.update(shifts).set(update).where(eq(shifts.id, id)).returning();
    return updated;
  }

  async deleteShift(id: number): Promise<void> {
    await db.delete(shifts).where(eq(shifts.id, id));
  }
  
  async getShift(id: number): Promise<Shift | undefined> {
    const [shift] = await db.select().from(shifts).where(eq(shifts.id, id));
    return shift;
  }

  // Clock Events
  async createClockEvent(event: InsertClockEvent): Promise<ClockEvent> {
    const [newEvent] = await db.insert(clockEvents).values(event).returning();
    return newEvent;
  }

  async getClockEvents(userId?: number): Promise<ClockEvent[]> {
    if (userId) {
      return await db.select().from(clockEvents).where(eq(clockEvents.userId, userId)).orderBy(desc(clockEvents.timestamp));
    }
    return await db.select().from(clockEvents).orderBy(desc(clockEvents.timestamp));
  }

  async getLastClockEvent(userId: number): Promise<ClockEvent | undefined> {
    const [event] = await db.select().from(clockEvents)
      .where(eq(clockEvents.userId, userId))
      .orderBy(desc(clockEvents.timestamp))
      .limit(1);
    return event;
  }

  // Settings
  async getPayrollSettings(): Promise<PayrollSettings | undefined> {
    const [settings] = await db.select().from(payrollSettings).limit(1);
    return settings;
  }

  async updatePayrollSettings(update: Partial<PayrollSettings>): Promise<PayrollSettings> {
    const existing = await this.getPayrollSettings();
    if (existing) {
      const [updated] = await db.update(payrollSettings)
        .set(update)
        .where(eq(payrollSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      // Create default if not exists
      const [created] = await db.insert(payrollSettings).values(update as any).returning();
      return created;
    }
  }

  // Public Holidays
  async getPublicHolidays(): Promise<PublicHoliday[]> {
    return await db.select().from(publicHolidays).orderBy(publicHolidays.date);
  }
}

export const storage = new DatabaseStorage();
