import { z } from 'zod';
import { paymentFormSchema, paymentRecordSchema, revenueSummarySchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  payments: {
    create: {
      method: 'POST' as const,
      path: '/api/create-payment' as const,
      input: paymentFormSchema,
      responses: {
        200: paymentRecordSchema,
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/payments/:id' as const,
      responses: {
        200: paymentRecordSchema,
        404: errorSchemas.internal,
      }
    }
  },
  analytics: {
    summary: {
      method: 'GET' as const,
      path: '/api/revenue-summary' as const,
      responses: {
        200: revenueSummarySchema,
      },
    }
  }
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
