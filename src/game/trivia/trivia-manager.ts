import { BadRequestException, Injectable } from '@nestjs/common';
import { ITrivia } from '../interface/itrivia.interface';
import { Trivia } from '../entities/trivia.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HelperService } from 'src/helper/helper.service';
import { GameOptions } from '../enum/game.enum';

@Injectable()
export class TriviaManager implements ITrivia {
  constructor(
    private readonly helperService: HelperService,
    @InjectRepository(Trivia)
    private readonly triviaRepository: Repository<Trivia>,
  ) {}
  public load = async (
    category_id: string,
    questions_per_game: number,
    difficulty_level: number,
  ): Promise<string> => {
    const triviaList = (await this.get(category_id, difficulty_level)) || [];
    const triviaLength = triviaList.length || 0;
    if (!triviaLength) return;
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
        const { question, answer, hint, id, time } = questionTrivia;
        const triviaPayload = {
          question,
          answer,
          hint,
          id,
          time: !time ? TIMER : time,
        };

        tempTrivia = [...tempTrivia, triviaPayload];
        set.add(rand);
      }
    }
    const trivia = JSON.stringify(tempTrivia);
    if (tempTrivia.length === 0)
      throw new BadRequestException(
        'we were not able to pull trivia questions. ',
      );
    return trivia;
  };
  public get = async (
    category_id: string,
    difficulty_level: number,
  ): Promise<Trivia[]> => {
    const trivia = await this.triviaRepository.find({
      where: {
        category_id,
        isActive: true,
      },
    });
    return trivia.filter(
      (trivia) =>
        !trivia.difficulty_level ||
        trivia.difficulty_level === difficulty_level,
    );
  };
  public getById = async (id: number): Promise<Trivia> =>
    await this.triviaRepository.findOneBy({ id });
}
