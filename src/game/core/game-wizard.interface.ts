export interface GameWizardInterface {
  create(createGameDto: any): Promise<any>;
  fetchGameSetupCategories(gameSessionId: string, userId: string): Promise<any>;
}
