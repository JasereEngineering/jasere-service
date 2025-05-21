export abstract class AbstractException {
  abstract createException(message: string | any, type: string): void;
}
