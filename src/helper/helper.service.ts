import { Injectable } from '@nestjs/common';

@Injectable()
export class HelperService {
  async assignObject(target, source) {
    Object.assign(target, source);
  }
}
