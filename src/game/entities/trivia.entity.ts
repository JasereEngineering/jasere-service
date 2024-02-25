import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Trivia {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  category_id: string;

  @Column()
  question: string;

  @Column()
  answer: string;

  @Column()
  hint: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
