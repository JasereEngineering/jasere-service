import { IGameSetup } from '../interface/igamesetup.interface';
import { ICategoryBasedGameSetup } from '../interface/icategorybasedgamesetup.interface';

export type GameSetup = IGameSetup | ICategoryBasedGameSetup;
