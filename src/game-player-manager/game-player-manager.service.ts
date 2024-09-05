import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { GamePlayer } from './entities/game-player.entity';
import { Repository, DataSource } from 'typeorm';
import { IGamePlayerManager } from './interface/igameplayermanager.interface';
import { plainToInstance } from 'class-transformer';
import { Player } from 'src/types/player.type';
import { GameResult } from 'src/game/entities/game-result.entity';
import { CreateGame } from 'src/game/entities/create-game.entity';

@Injectable()
export class GamePlayerManagerService implements IGamePlayerManager {
  constructor(
    @InjectRepository(GamePlayer)
    private gamePlayerRepository: Repository<GamePlayer>,
    private dataSource: DataSource,
  ) {}
  public add = async (
    player: GamePlayer,
    createdGame: CreateGame,
    user_id: string,
  ) => {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { player_name, game_pin, avatar } = player;
      const tempPlayer = await this.gamePlayerRepository.findOne({
        where: {
          player_name,
          game_pin,
        },
      });
      const updateCriteria = { player_name, game_pin };
      if (tempPlayer)
        return await this.gamePlayerRepository.update(updateCriteria, player);

      if (!createdGame) return;

      const { game_id, game_session_id } = createdGame;
      await this.dataSource.transaction(async (manager) => {
        manager.insert(GamePlayer, player);
        manager.insert(GameResult, {
          player_name,
          game_id,
          game_session_id,
          avatar,
          user_id,
          polls: JSON.stringify([]),
        });
      });

      return player;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      return;
    } finally {
      await queryRunner.release();
    }
  };
  public get = async (condition: any): Promise<GamePlayer[]> =>
    plainToInstance(
      GamePlayer,
      await this.gamePlayerRepository.find({ where: condition }),
    );

  public getPlayer = async (player: Player): Promise<GamePlayer> => {
    const { game_pin, player_name } = player;
    return plainToInstance(
      GamePlayer,
      await this.gamePlayerRepository.findOneBy({ game_pin, player_name }),
    );
  };
  public update = async (
    player: GamePlayer,
    lemon_number,
  ): Promise<GamePlayer> => {
    return plainToInstance(
      GamePlayer,
      await this.gamePlayerRepository.save({ ...player, lemon_number }),
    );
  };
}
