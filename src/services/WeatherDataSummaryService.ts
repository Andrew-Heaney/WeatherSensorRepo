import type {
  ReadingRepository,
  } from '../repositories/readingRepository.ts';
import type {
  CreateGetWeatherDataSummaryInput,
  CreateGetWeatherDataSummaryResponse,
} from '../schemas/WeatherDataSummary.ts'

export class WeatherDataSummaryService {
  private readonly repository: ReadingRepository;

  constructor(repository: ReadingRepository) {
    this.repository = repository;
  }

  getWeatherDataSummary(input: CreateGetWeatherDataSummaryInput): CreateGetWeatherDataSummaryResponse | undefined {
    const now = new Date();
    let start: string;
    let finish: string;

    switch (input.period) {
      case 'day': {
        const d = new Date(now);
        d.setUTCDate(d.getUTCDate() - 1);
        start = d.toISOString();
        finish = now.toISOString();
        break;
      }
      case 'week': {
        const d = new Date(now);
        d.setUTCDate(d.getUTCDate() - 7);
        start = d.toISOString();
        finish = now.toISOString();
        break;
      }
      case 'month': {
        const d = new Date(now);
        d.setUTCMonth(d.getUTCMonth() - 1);
        start = d.toISOString();
        finish = now.toISOString();
        break;
      }
      case 'custom': {
        if (!input.from || !input.to){
          throw new Error('Custom values not set');
        }
        start = new Date(input.from).toISOString();
        finish = new Date(input.to).toISOString();
        break;
      }
      default: {
        const d = new Date(now);
        d.setUTCDate(d.getUTCDate() - 1);
        start = d.toISOString();
        finish = now.toISOString();
        break;
      }
    }
    var getData = this.repository.getSummary(start,finish, input.sensorId);

    var result = getData.filter(x => input.metric.includes(x.metric));
    
    return result.map((x) => ({
      metric: x.metric,
      statistic: input.statistic,
      value: x[input.statistic],
    }));
  }
}
