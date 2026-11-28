import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  CreateWeatherDataResponseSchema,
  CreateWeatherDataSchema,
} from '../schemas/AddWeatherData.ts';
import { GetAllWeatherDataResponseSchema, WeatherDataResponseSchema } from '../schemas/GetAllWeatherData.ts';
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
        querystring: GetWeatherDataSummarySchema,
        response: {
          200: GetWeatherDataSummaryResponseSchema,
          500: z.object({ message: z.string() }),
        },
      },
    },
    async(request, reply) => {
      const result = getWeatherDataSummaryService.getWeatherDataSummary(request.query);

      if (!result){
        return reply.status(500).send({message: 'Internal Error has Occurred.'});
      }

      return reply.status(200).send(result);
    },
  );
};
