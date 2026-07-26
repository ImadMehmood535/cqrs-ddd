export const USER_DIRECTORY = Symbol('USER_DIRECTORY');

/** Raised when the users service could not be consulted. */
export class UserDirectoryError extends Error {
  constructor(readonly status?: number) {
    super('Failed to fetch user data');
    this.name = 'UserDirectoryError';
  }
}

export interface IUserDirectory {
  /**
   * Profile the users service holds for a token's subject. A valid token whose
   * user cannot be resolved is not authenticated.
   */
  findByUserId(userId: number): Promise<unknown>;
}
