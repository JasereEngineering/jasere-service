import { number } from 'zod';
import { UserProfile } from './user.profile';

export class UserProfileBuilder {
  constructor(private userProfile: UserProfile) {
    this.userProfile = userProfile;
  }

  setUserId(user_id: string): UserProfileBuilder {
    this.userProfile.setUserId(user_id);
    return this;
  }
  setPassword(password: string): UserProfileBuilder {
    this.userProfile.setPassword(password);
    return this;
  }
  setUsername(username: string): UserProfileBuilder {
    this.userProfile.setUsername(username);
    return this;
  }

  setEmail(email: string): UserProfileBuilder {
    this.userProfile.setEmail(email);
    return this;
  }

  setFirstName(firstName: string): UserProfileBuilder {
    this.userProfile.setFirstName(firstName);
    return this;
  }
  setLastName(lastName: string): UserProfileBuilder {
    this.userProfile.setLastName(lastName);
    return this;
  }
  setGender = (gender: number): UserProfileBuilder => {
    this.userProfile.setGender(gender);
    return this;
  };
  setVerificationId = (verification_id: string): UserProfileBuilder => {
    this.userProfile.setVerificationId(verification_id);
    return this;
  };
  setTotalGamesPlayed(totalGamesPlayed: number): UserProfileBuilder {
    this.userProfile.setTotalGamesPlayed(totalGamesPlayed);
    return this;
  }
  setTotalGamesCreated(totalGamesCreated: number): UserProfileBuilder {
    this.userProfile.setTotalGamesCreated(totalGamesCreated);
    return this;
  }
  setTotalBadgesCollected(totalBadgesCollected: number): UserProfileBuilder {
    this.userProfile.setTotalBadgesCollected(totalBadgesCollected);
    return this;
  }
  build() {
    return this.userProfile;
  }
}
