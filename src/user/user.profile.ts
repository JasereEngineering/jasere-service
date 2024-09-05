import { UserProfileBuilder } from './user.profile.builder';

export class UserProfile {
  private user_id: string;
  private username: string;
  private email: string;
  private avatar?: string;
  private bio?: string;
  private total_games_played: number;
  private total_games_created: number;
  private total_badges_collected: number;
  private first_name: string;
  private last_name: string;
  private password: string;
  private gender: string;
  private verification_id: string;

  getUsername = (): string => this.username;
  getEmail = (): string => this.email;
  getAvatar = (): string | undefined => this.avatar;
  getBio = (): string | undefined => this.bio;
  getTotalGamesPlayed = (): number | null => this.total_games_played;
  getTotalGamesCreated = (): number => this.total_games_created;
  getFirstName = (): string => this.first_name;
  getLastName = (): string => this.last_name;
  getUserId = (): string => this.user_id;
  getPassword = (): string => this.password;
  getGender = (): string => this.gender;
  getVerificationId = (): string => this.verification_id;

  setUserId = (user_id: string): void => {
    this.user_id = user_id;
  };
  setPassword = (password: string): void => {
    this.password = password;
  };
  setUsername = (username: string): void => {
    this.username = username;
  };

  setEmail = (email: string): void => {
    this.email = email;
  };

  setFirstName = (firstName: string): void => {
    this.first_name = firstName;
  };
  setLastName = (lastName: string): void => {
    this.last_name = lastName;
  };
  setTotalGamesPlayed = (totalGamesPlayed: number): void => {
    this.total_games_played = totalGamesPlayed;
  };
  setTotalGamesCreated = (totalGamesCreated: number): void => {
    this.total_games_created = totalGamesCreated;
  };
  setTotalBadgesCollected(totalBadgesCollected: number): void {
    this.total_badges_collected = totalBadgesCollected;
  }
  setGender = (gender: string): void => {
    this.gender = gender;
  };
  setVerificationId = (verification_id: string): void => {
    this.verification_id = verification_id;
  };
  static builder = (): UserProfileBuilder =>
    new UserProfileBuilder(new UserProfile());
}
