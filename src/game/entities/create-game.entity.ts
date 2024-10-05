import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class CreateGame {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'citext' })
  name: string;

  @Column()
  game_id: number;

  @Column()
  user_id: string;

  @Column()
  game_session_id: string;

  @Column({ nullable: true })
  category_id?: string;

  @Column({ nullable: true })
  game_pin: string;

  @Column({ nullable: true })
  trivia: string;

  @Column({ nullable: true })
  time: number;

  @Column({ nullable: true })
  description: string;
  @Column({ nullable: true })
  player_count: number;
  @Column({ nullable: true })
  difficulty_level: number;

  @Column({ default: false })
  isActive: boolean;

  @Column({ nullable: true })
  game_status: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
