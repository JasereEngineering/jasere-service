import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class Logger {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  request: string;
  @Column()
  response: string;
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
