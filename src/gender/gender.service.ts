import { Injectable } from '@nestjs/common';
import { Gender } from './entities/gender.entity';
import { GenderRepository } from './repository/gender.repository';

@Injectable()
export class GenderService {
  constructor(private readonly genderRepository: GenderRepository) {}
  public getGenders = async (): Promise<Gender[]> =>
    this.genderRepository.findAll();
  public getGenderById = async (id): Promise<Gender> =>
    this.genderRepository.findOne(id);
}
