import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GameCategory {
  @Exclude()
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  game_id: number;

  @Column()
  category_name: string;

  @Column({ nullable: true })
  category_description: string;

  @Column({ unique: true })
  category_id: string;

  @Column({ nullable: true })
  questions_count: number;
  @Column({ nullable: true })
  questions_per_game: number;
  @Column({ nullable: true })
  rounds_per_game: number;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  points: number;

  @Column({ nullable: true })
  team_count: number;

  @Column({ nullable: true })
  player_count: number;

  @Exclude()
  @Column({ nullable: true })
  user_id: string;

  @Exclude()
  @Column({ nullable: true })
  owner: string;

  @Exclude()
  @Column({ default: false })
  isActive: boolean;

  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
