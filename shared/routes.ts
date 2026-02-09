import { z } from "zod";
import { 
  insertUserSchema, 
  insertSiteSchema, 
  insertShiftSchema,
  insertClockEventSchema,
  insertPayrollSettingsSchema,
  insertPublicHolidaySchema,
  users, 
  sites, 
  shifts, 
  clockEvents,
  payrollSettings,
  publicHolidays
} from "./schema";

export { 
  insertUserSchema, 
  insertSiteSchema, 
  insertShiftSchema,
  insertClockEventSchema,
  insertPayrollSettingsSchema,
  insertPublicHolidaySchema
};

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// Custom Input Schemas
export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const clockInSchema = z.object({
  userId: z.number(),
  siteId: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  accuracy: z.number(),
  type: z.enum(["clock_in", "clock_out"]),
});

export const rosterQuerySchema = z.object({
  siteId: z.coerce.number().optional(),
  startDate: z.string().optional(), // YYYY-MM-DD
  endDate: z.string().optional(),   // YYYY-MM-DD
});

export const payrollReportSchema = z.object({
  startDate: z.string(), // YYYY-MM-DD
  endDate: z.string(),   // YYYY-MM-DD
});

export const api = {
  auth: {
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: loginSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout" as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  users: {
    list: {
      method: "GET" as const,
      path: "/api/users" as const,
      responses: {
        200: z.array(z.custom<typeof users.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/users" as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  sites: {
    list: {
      method: "GET" as const,
      path: "/api/sites" as const,
      responses: {
        200: z.array(z.custom<typeof sites.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/sites" as const,
      input: insertSiteSchema,
      responses: {
        201: z.custom<typeof sites.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/sites/:id" as const,
      responses: {
        200: z.custom<typeof sites.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  shifts: {
    list: {
      method: "GET" as const,
      path: "/api/shifts" as const,
      input: rosterQuerySchema,
      responses: {
        200: z.array(z.custom<typeof shifts.$inferSelect & { user: typeof users.$inferSelect, site: typeof sites.$inferSelect }>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/shifts" as const,
      input: insertShiftSchema,
      responses: {
        201: z.custom<typeof shifts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: "PATCH" as const,
      path: "/api/shifts/:id" as const,
      input: insertShiftSchema.partial(),
      responses: {
        200: z.custom<typeof shifts.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/shifts/:id" as const,
      responses: {
        204: z.void(),
      },
    },
  },
  clock: {
    event: {
      method: "POST" as const,
      path: "/api/clock" as const,
      input: clockInSchema,
      responses: {
        201: z.custom<typeof clockEvents.$inferSelect & { warning?: string }>(),
        400: errorSchemas.validation,
        403: errorSchemas.unauthorized, // Geofence block
      },
    },
    history: {
      method: "GET" as const,
      path: "/api/clock/history" as const,
      input: z.object({ userId: z.coerce.number().optional() }),
      responses: {
        200: z.array(z.custom<typeof clockEvents.$inferSelect>()),
      },
    },
  },
  settings: {
    get: {
      method: "GET" as const,
      path: "/api/settings" as const,
      responses: {
        200: z.custom<typeof payrollSettings.$inferSelect>(),
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/settings" as const,
      input: insertPayrollSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof payrollSettings.$inferSelect>(),
      },
    },
  },
  payroll: {
    report: {
      method: "GET" as const,
      path: "/api/payroll/report" as const,
      input: payrollReportSchema,
      responses: {
        200: z.array(z.any()), // Complex report structure
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
