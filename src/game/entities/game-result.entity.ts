import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GameResult {
  @Exclude()
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  game_id: number;

  @Column()
  game_session_id: string;

  @Column('citext', { nullable: true })
  player_name: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column()
  polls: string;

  @Column({ nullable: true })
  user_id?: string;

  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
