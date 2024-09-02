import { Injectable } from '@nestjs/common';

@Injectable()
export class HelperService {
  async assignObject(target, source) {
    Object.assign(target, source);
  }
  generateRandomNumberFromArrayLength(length: number): number {
    return Math.floor(Math.random() * length);
  }
  shuffleArray(array: []) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
  public fetchTimeStamp = (): string => Date.now().toString();
}
