import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Trivia {
  @Exclude()
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category_id: string;

  @Column()
  question: string;

  @Column({ type: 'citext' })
  answer: string;

  @Column()
  hint: string;

  @Column({ nullable: true })
  difficulty_level: number;

  @Exclude()
  @Column({ nullable: true })
  user_id: string;

  @Column({ nullable: true })
  time: number;

  @Column({ default: true })
  isActive: boolean;

  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
