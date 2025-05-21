export abstract class AbstractScrambledWordsWizardService {
  abstract create(createGameDto: any): Promise<any>;
  abstract fetchGameSetupCategories(
    gameSessionId: string,
    userId: string,
  ): Promise<any>;
}
