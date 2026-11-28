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
    var result = this.repository.getAll();

    return result;
  }
}
