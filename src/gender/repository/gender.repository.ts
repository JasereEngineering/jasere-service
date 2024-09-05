import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Gender } from '../entities/gender.entity';

@Injectable()
export class GenderRepository {
  constructor(
    @InjectRepository(Gender)
    private readonly genderRepository: Repository<Gender>,
  ) {}

  async findAll(): Promise<Gender[]> {
    return this.genderRepository.find();
  }
}
