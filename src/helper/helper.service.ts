import { Injectable } from '@nestjs/common';
import * as moment from 'moment-timezone';

@Injectable()
export class HelperService {
  async assignObject(target, source) {
    Object.assign(target, source);
  }
  generateRandomNumberFromArrayLength(length: number): number {
    return Math.floor(Math.random() * length);
  }
  public shuffleArray = (array: []) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };
  private convertCreatedAtToWAT = (createdAt: Date): string => {
    const watTime = moment(createdAt).utc().add(1, 'hours');
    return watTime.tz('Africa/Lagos').format('YYYY-MM-DD HH:mm:ss');
  };
  public fetchTimeStamp = (): string => Date.now().toString();
  public computeTimeDifference = (targetTime): number => {
    const currentDate = moment(this.convertCreatedAtToWAT(new Date()));
    const targetDate = moment(this.convertCreatedAtToWAT(targetTime)); // targetTime should be in a valid date format
    //console.log( `Current Date - ${currentDate}`  );
    //console.log( `Target Date - ${targetDate}` );
    const diffInSeconds = currentDate.diff(targetDate, 'seconds');

    return diffInSeconds;
  };
}
