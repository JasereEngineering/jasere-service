import { Trivia } from '../entities/trivia.entity';

export interface ITrivia {
  load(category_id: string): Promise<string>;
  get(category_id: string): Promise<Trivia[]>;
  getById(trivia_id: number): Promise<Trivia>;
}
