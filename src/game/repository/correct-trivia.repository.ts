import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { CorrectTrivia } from '../entities/correct-trivia.entity';

@Injectable()
export class CorrectTriviaRepository {
  constructor(
    @InjectRepository(CorrectTrivia)
    private readonly correctTrivia: Repository<CorrectTrivia>,
  ) {}
  public create = async (createGameCategoryDto: CreateGameCategoryDto) =>
    this.correctTrivia.save(createGameCategoryDto);
  public find = async <T>(condition: T) =>
    this.correctTrivia.find({
      where: condition,
    });
  public findOneBy = async <T>(condition: T) =>
    this.correctTrivia.findOneBy(condition);
}
