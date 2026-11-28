import { z } from 'zod';

export const CreateWeatherDataSchema = z.object({
  sensorId: z.string().trim().min(1, 'sensorId is required').max(100),
  timestamp: z.iso.datetime({ offset: true }).optional(),
  metrics: z
    .record(z.string().trim().min(1).max(64), z.number().finite())
    .refine((obj) => Object.keys(obj).length > 0, {
      message: 'At least one metric must be provided',
    }),
});

export const CreateWeatherDataResponseSchema = z.object({
  sensorId: z.string(),
  recordedAt: z.string(),
  metricsStored: z.number().int(),
});

export type CreateReadingInput = z.infer<typeof CreateWeatherDataSchema>;
export type CreateReadingResponse = z.infer<typeof CreateWeatherDataResponseSchema>;
