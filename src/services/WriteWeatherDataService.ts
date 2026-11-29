import type {
  ReadingRepository,
  ReadingRow,
} from '../repositories/readingRepository.ts';
import type {
  CreateReadingInput,
  CreateReadingResponse,
} from '../schemas/AddWeatherData.ts';

export class WriteWeatherDataService {
  private readonly repository: ReadingRepository;

  constructor(repository: ReadingRepository) {
    this.repository = repository;
  }

  recordReading(input: CreateReadingInput): CreateReadingResponse {
    const recordedAt = new Date(input.timestamp ?? Date.now()).toISOString();

    const rows: ReadingRow[] = Object.entries(input.metrics).map(
      ([metric, value]) => ({
        sensorId: input.sensorId.toLowerCase(),
        metric: metric.trim().toLowerCase(),
        value,
        recordedAt,
      }),
    );

    this.repository.insertMany(rows);

    return {
      sensorId: input.sensorId,
      recordedAt,
      metricsStored: rows.length,
    };
  }
}
