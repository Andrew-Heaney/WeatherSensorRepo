import type {
  ReadingRepository,
  } from '../repositories/readingRepository.ts';
import type {
  GetAllWeatherDataResponse,
} from '../schemas/GetAllWeatherData.ts';

export class GetAllWeatherDataService {
  private readonly repository: ReadingRepository;

  constructor(repository: ReadingRepository) {
    this.repository = repository;
  }

  getWeatherData(): GetAllWeatherDataResponse {
    return this.repository.getAll();
  }
}
