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

  public findAll = async (): Promise<Gender[]> => this.genderRepository.find();
  public findOne = async (id: number) =>
    this.genderRepository.findOneBy({ id });
}
