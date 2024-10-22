import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { array, string } from 'zod';

@Entity()
export class CorrectTrivia {
  @Exclude()
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category_id: string;

  @Column({ type: 'citext' })
  question: string;

  @Column({ type: 'citext' })
  question_type: string;

  @Column({ type: 'citext' })
  answer: string;

  @Column('simple-array')
  options: string[];

  @Column({ nullable: true })
  asset_uri: string;

  @Column({ nullable: true })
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
