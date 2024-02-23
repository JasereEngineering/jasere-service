import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CryptographyService {
  private async getSaltRounds(): Promise<string> {
    return await bcrypt.genSalt();
  }
  public async hashPassword(password: string): Promise<string> {
    const saltOrRounds = await this.getSaltRounds();
    const hash = await bcrypt.hash(password, saltOrRounds);
    return hash;
  }
  public async comparePassword({ hashedPassword, pass }) {
    return bcrypt.compare(pass, hashedPassword);
  }
  public async hashUsingShaMethod(value: string) {
    return await bcrypt.hash(value, await this.getSaltRounds());
  }
}
