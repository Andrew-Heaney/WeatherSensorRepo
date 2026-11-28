import Fastify from 'fastify';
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
