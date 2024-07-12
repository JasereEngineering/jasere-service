export interface ITrivia {
  load(category_id: string): Promise<string>;
}
