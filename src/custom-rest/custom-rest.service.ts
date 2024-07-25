import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom, map } from 'rxjs';

@Injectable()
export class CustomRestService {
  constructor(private readonly httpService: HttpService) {}
  public get = async <T>(url: string): Promise<T> =>
    await firstValueFrom(
      this.httpService.get<T>(url).pipe(map((response) => response.data)),
    );

  public post = async <T>(url: string, data: T): Promise<T> =>
    await firstValueFrom(
      this.httpService
        .post<T>(url, data)
        .pipe(map((response) => response.data)),
    );
}
