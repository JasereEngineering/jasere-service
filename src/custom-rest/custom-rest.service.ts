import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom, map } from 'rxjs';

@Injectable()
export class CustomRestService {
  constructor(private readonly httpService: HttpService) {}
  public get = async (url: string): Promise<any> =>
    await firstValueFrom(
      this.httpService.get(url).pipe(map((response) => response.data)),
    );

  public post = async <T>(url: string, data: T): Promise<any> =>
    await firstValueFrom(
      this.httpService.post(url, data).pipe(map((response) => response.data)),
    );
}
