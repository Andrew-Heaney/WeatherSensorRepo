import Fastify from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { jsonSchemaTransform } from 'fastify-type-provider-zod';
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { createDatabase } from './db/database.ts';
import { ReadingRepository } from './repositories/readingRepository.ts';
import { weatherDataRoutes } from './routes/WeatherData.ts';
import { WriteWeatherDataService } from './services/WriteWeatherDataService.ts';
import { GetAllWeatherDataService } from './services/GetAllWeatherDataService.ts';
import { WeatherDataSummaryService } from './services/WeatherDataSummaryService.ts';

export interface AppOptions {
  dbPath?: string;
  logger?: boolean;
}

export function buildApp(options: AppOptions = {}) {
  const app = Fastify({ logger: options.logger ?? true });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const db = createDatabase(options.dbPath);
  const readingRepository = new ReadingRepository(db);
  const writeWeatherDataService = new WriteWeatherDataService(readingRepository);
  const getAllWeatherDataService = new GetAllWeatherDataService(readingRepository);
  const getWeatherDataSummaryService = new WeatherDataSummaryService(readingRepository);

  app.addHook('onClose', async () => {
    db.close();
  });

  app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Weather Data API',
        description: 'REST API for ingesting and querying weather sensor metrics',
        version: '1.0.0',
      },
      tags: [
        { name: 'Readings', description: 'Ingest sensor readings' },
        { name: 'Summary', description: 'Query aggregated weather metrics' },
      ],
    },
    transform: jsonSchemaTransform,
  });

  app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
  });

  app.get('/ping', async () => {
    return { message: 'pong' };
  });

  app.register(weatherDataRoutes, {
    prefix: '/api/v1',
    writeWeatherDataService,
    getAllWeatherDataService,
    getWeatherDataSummaryService
  });

  return app;
}
