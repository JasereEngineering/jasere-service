import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';

@Entity()
export class GamePlayer {
  @PrimaryGeneratedColumn()
  id: number;
  
  @Column()
  player_name: string;

  @Column()
  client_id: string;

  @Column()
  game_pin: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
