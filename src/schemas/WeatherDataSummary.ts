import { z } from 'zod';

const stringArrayQuery = z
  .union([z.string().min(1), z.array(z.string().min(1))])
  .transform((val) => (Array.isArray(val) ? val : [val]).map((v) => v.toLowerCase()));

const StatisticSchema = z.enum(['avg','min','max','sum']);

export const GetWeatherDataSummarySchema = z.object({
    metric: stringArrayQuery,
    sensorId: stringArrayQuery.optional(),
    period: z.enum(['day','week','month','custom']).optional().describe('Time window(if empty, defaults to the last day)'),
    from: z.iso.date().optional().describe('Start date- YYYY-MM-DD. Must be used with custom Period'),
    to: z.iso.date().optional().describe('End date YYYY-MM-DD. Must be used with Custom Period'),
    statistic: StatisticSchema,
  })
  .refine((q) => !(q.from && q.to && q.from > q.to), {
    message: "'from' date must be earlier than 'to' date",
  })
  .refine(
  (request) => request.period !== 'custom' || Boolean(request.from && request.to),
  {
    message: "'from' and 'to' must be populated when 'custom' is selected",
    path: ['from'],
  });

export type CreateGetWeatherDataSummaryInput = z.infer<typeof GetWeatherDataSummarySchema>;

export const GetWeatherDataSummaryResponseSchema = z.array(z.object({
  metric: z.string(),
  statistic: z.string(),
  value: z.number(),
}));

export type CreateGetWeatherDataSummaryResponse = z.infer<typeof GetWeatherDataSummaryResponseSchema>;
