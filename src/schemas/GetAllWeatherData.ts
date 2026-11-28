import { z } from 'zod';

export const WeatherDataResponseSchema = z.object({
  sensorId: z.string(),
  metric: z.string(),
  value: z.number(),
  recordedAt: z.string(),
});

export type WeatherDataResponse = z.infer<typeof WeatherDataResponseSchema>;

export const GetAllWeatherDataResponseSchema = z.array(WeatherDataResponseSchema);

export type GetAllWeatherDataResponse = z.infer<typeof GetAllWeatherDataResponseSchema>;
