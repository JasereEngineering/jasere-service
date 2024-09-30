import { Trivia } from '../entities/trivia.entity';

export interface ITrivia {
  load(
    category_id: string,
    questions_per_game: number,
    difficulty_level: number,
  ): Promise<string>;
  get(category_id: string, difficulty_level: number): Promise<Trivia[]>;
  getById(trivia_id: number): Promise<Trivia>;
}
