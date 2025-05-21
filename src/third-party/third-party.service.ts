import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AxiosResponse } from 'axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ThirdPartyService {
  constructor(private readonly httpService: HttpService) {}
  post = async <T>(
    endPoint: string,
    payload: T,
    headers,
  ): Promise<AxiosResponse> => {
    const response = await firstValueFrom(
      this.httpService.post(endPoint, payload, { headers }),
    );
    if (!response)
      throw new HttpException(
        'error occured in consuming 3rd party service.',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    return response;
  };
  request = async (options: unknown): Promise<AxiosResponse> => {
    const response = await firstValueFrom(this.httpService.request(options));
    if (!response)
      throw new HttpException(
        `error occurred in sending request`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    return response;
  };
}
