import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GamePlayer } from './entities/game-player.entity';
import { Repository } from 'typeorm';
import { IGamePlayerManager } from './interface/igameplayermanager.interface';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class GamePlayerManagerService implements IGamePlayerManager {
  constructor(
    @InjectRepository(GamePlayer)
    private gamePlayerRepository: Repository<GamePlayer>,
  ) {}
  public add = async (player: {
    player_name: string;
    game_pin: string;
    avatar: string;
    client_id?: string;
  }) => {
    const { player_name, game_pin } = player;
    const tempPlayer = await this.gamePlayerRepository.findOne({
      where: {
        player_name,
        game_pin,
      },
    });
    const updateCriteria = { player_name, game_pin };
    if (tempPlayer)
      return await this.gamePlayerRepository.update(updateCriteria, player);
    return await this.gamePlayerRepository.save(player);
  };
  public get = async (game_pin: string): Promise<GamePlayer[]> =>
    plainToInstance(
      GamePlayer,
      await this.gamePlayerRepository.find({ where: { game_pin } }),
    );
}
