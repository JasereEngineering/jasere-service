import { BadRequestException, Injectable } from '@nestjs/common';
import { ITrivia } from '../interface/itrivia.interface';
import { Trivia } from '../entities/trivia.entity';
import { HelperService } from 'src/helper/helper.service';
import { GameOptions } from '../enum/game.enum';
import { CorrectTrivia } from '../entities/correct-trivia.entity';
import { CorrectTriviaRepository } from '../repository/correct-trivia.repository';

@Injectable()
export class CorrectTriviaManager implements ITrivia {
  constructor(
    private readonly helperService: HelperService,
    private readonly correctTriviaRepository: CorrectTriviaRepository,
  ) {}
  public load = async (
    category_id: string,
    questions_per_game: number,
    difficulty_level: number,
  ): Promise<string> => {
    const triviaList = (await this.get(category_id, difficulty_level)) || [];
    const triviaLength = triviaList.length || 0;
    if (!triviaLength)
      throw new BadRequestException(
        `we were not able to pull trivia questions. `,
      );

    const { TRIVIA_COUNT, TIMER } = GameOptions;
    const limit =
      questions_per_game < TRIVIA_COUNT || triviaLength < TRIVIA_COUNT
        ? triviaLength
        : TRIVIA_COUNT;
    let tempTrivia = [];
    const set = new Set();

    while (tempTrivia.length < limit) {
      const rand =
        this.helperService.generateRandomNumberFromArrayLength(triviaLength);
      if (!set.has(rand)) {
        const questionTrivia = triviaList[rand];
        const {
          question,
          answer,
          hint,
          id,
          time,
          question_type,
          options,
          asset_uri,
        } = questionTrivia;
        const triviaPayload = {
          question,
          question_type,
          asset_uri,
          answer,
          hint,
          id,
          options: this.helperService.shuffleArray( JSON.parse(options)),
          time: !time ? TIMER : time,
        };

        tempTrivia = [...tempTrivia, triviaPayload];
        set.add(rand);
      }
    }
    const trivia = JSON.stringify(tempTrivia);
    return trivia;
  };
  public get = async (
    category_id: string,
    difficulty_level: number,
  ): Promise<CorrectTrivia[]> => {
    const trivia = await this.correctTriviaRepository.find({
      category_id,
      isActive: true,
    });
    return trivia.filter(
      (trivia) =>
        !trivia.difficulty_level ||
        trivia.difficulty_level === difficulty_level,
    );
  };
  public getById = async (id: number): Promise<Trivia> =>
    await this.correctTriviaRepository.findOneBy({ id });
}
