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
  url: string;

  @Column()
  body: string;

  @Column()
  method: string;

  @Column()
  response: string;

  @Column()
  statusCode: number;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
