import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GameSessionLog {
  @PrimaryGeneratedColumn()
  @Exclude()
  id: number;

  @Column()
  game_pin: string;
  @Column({ nullable: true, type: 'citext' })
  player_name: string;
  @Column()
  event: string;
  @Column({ type: 'jsonb' })
  payload: {};
  @Column({ type: 'jsonb' })
  response: any;
  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
