import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import {
  CreateWeatherDataResponseSchema,
  CreateWeatherDataSchema,
} from '../schemas/AddWeatherData.ts';
import { GetAllWeatherDataResponseSchema } from '../schemas/GetAllWeatherData.ts';
import { GetWeatherDataSummarySchema, GetWeatherDataSummaryResponseSchema } from '../schemas/WeatherDataSummary.ts';
import type { WriteWeatherDataService } from '../services/WriteWeatherDataService.ts';
import type { GetAllWeatherDataService } from '../services/GetAllWeatherDataService.ts';
import type { WeatherDataSummaryService } from '../services/WeatherDataSummaryService.ts'


export interface WeatherDataRouteOptions {
  writeWeatherDataService: WriteWeatherDataService;
  getAllWeatherDataService: GetAllWeatherDataService;
  getWeatherDataSummaryService: WeatherDataSummaryService;
}

export const weatherDataRoutes: FastifyPluginAsyncZod<WeatherDataRouteOptions> = async (
  app,
  { writeWeatherDataService, getAllWeatherDataService, getWeatherDataSummaryService },
) => {
  app.post(
    '/readings',
    {
      schema: {
        tags: ['Readings'],
        summary: 'Store weather metrics for a sensor',
        body: CreateWeatherDataSchema,
        response: {
          201: CreateWeatherDataResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const result = writeWeatherDataService.recordReading(request.body);
      return reply.status(201).send(result);
    },
  );

  app.get(
    '/readings',
    {
      schema: {
        tags: ['Readings'],
        summary: 'Retrieve all stored sensor readings',
        response: {
          200: GetAllWeatherDataResponseSchema,
        },
      },
    },
    async () => {
      return getAllWeatherDataService.getWeatherData();
    },
  );
  app.get(
    '/summary',
    {
      schema: {
        tags: ['Summary'],
        summary: 'Retrieve statistics of stored data',
        querystring: GetWeatherDataSummarySchema,
        response: {
          200: GetWeatherDataSummaryResponseSchema,
        },
      },
    },
    async(request, reply) => {
      const result = getWeatherDataSummaryService.getWeatherDataSummary(request.query);

      return reply.status(200).send(result);
    },
  );
};
