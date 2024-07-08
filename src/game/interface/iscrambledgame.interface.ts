import { Repository } from 'typeorm';
import { Trivia } from '../entities/trivia.entity';

export interface IScrambledGame {
  getTrivia(
    category_id: string,
    triviaRepository: Repository<Trivia>,
  ): Promise<Trivia[]>;
}
