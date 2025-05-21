import { CreateGameSetupDto } from '../dto/create-game-setup.dto';

export abstract class AbstractGameWizardService {
  abstract setupGameCreation(createGameSetup: CreateGameSetupDto): Promise<any>;
  abstract fetchGameSetupCategories(
    gameSessionId: string,
    userId: string,
  ): Promise<any>;
}
