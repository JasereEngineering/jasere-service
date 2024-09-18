export interface CacheStrategy {
  write(key, value): Promise<void>;
  get(key): Promise<string>;
}
