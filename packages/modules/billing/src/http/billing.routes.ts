import type { FastifyInstance } from 'fastify';
import { Type } from '@sinclair/typebox';

const InvoiceResponse = Type.Object({
  id: Type.String(),
  userId: Type.String(),
  amount: Type.Number(),
  currency: Type.String(),
  status: Type.Union([Type.Literal('pending'), Type.Literal('paid'), Type.Literal('cancelled')]),
  createdAt: Type.String({ format: 'date-time' }),
  paidAt: Type.Union([Type.String({ format: 'date-time' }), Type.Null()]),
});

export async function billingRoutes (app: FastifyInstance) {
  app.get(
    '/billing/invoices',
    {
      schema: {
        response: { 200: Type.Array(InvoiceResponse) },
        tags: ['billing'],
      },
    },
    async () => {
      return [];
    }
  );
}
