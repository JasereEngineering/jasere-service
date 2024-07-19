import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class GameLevel {
  @PrimaryGeneratedColumn()
  @Exclude()
  id: number;

  @Column()
  level: string;
  @Column()
  level_value: number;
  @Column({ nullable: true })
  descriptiom: string;
  @Exclude()
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
  @Exclude()
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
