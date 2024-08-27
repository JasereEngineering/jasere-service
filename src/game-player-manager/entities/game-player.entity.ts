import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GamePlayer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('citext', { nullable: true })
  player_name: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ nullable: true })
  lemon_number: number;

  @Exclude()
  @Column()
  client_id: string;

  @Exclude()
  @Column()
  game_pin: string;
  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
