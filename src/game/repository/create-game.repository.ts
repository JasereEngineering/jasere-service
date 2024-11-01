import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateGameCategoryDto } from '../dto/create-game-category.dto';
import { CreateGame } from '../entities/create-game.entity';

@Injectable()
export class CreateGameRepository {
  constructor(
    @InjectRepository(CreateGame)
    private readonly createGame: Repository<CreateGame>,
  ) {}

  public create = async (createGameCategoryDto: CreateGameCategoryDto) =>
    this.createGame.save(createGameCategoryDto);
  public find = async <T>(condition: T) =>
    this.createGame.find({
      where: condition,
      // order:{
      //   category_name:'ASC'
      // }
    });
  public findOneBy = async <T>(condition: T) =>
    this.createGame.findOneBy(condition);
}
