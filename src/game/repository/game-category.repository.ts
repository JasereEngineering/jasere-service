import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameCategory } from '../entities/game-category.entity';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';

@Injectable()
export class GameCategoryRepository {
  constructor(
    @InjectRepository(GameCategory)
    private readonly gameCategory: Repository<GameCategory>,
  ) {}

  public create = async (createGameCategoryDto: CreateGameCategoryDto) =>
    this.gameCategory.save(createGameCategoryDto);
  public find = async <T>(condition: T) =>
    this.gameCategory.find({
      where: condition,
      order: {
        category_name: 'ASC',
      },
    });
  public findOneBy = async <T>(condition: T) =>
    this.gameCategory.findOneBy(condition);
}
