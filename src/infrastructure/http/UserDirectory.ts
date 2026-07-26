import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IUserDirectory,
  UserDirectoryError,
} from './abstraction/IUserDirectory';

@Injectable()
export class UserDirectory implements IUserDirectory {
  constructor(private readonly config: ConfigService) {}

  async findByUserId(userId: number): Promise<unknown> {
    const backendLink = this.config.get<string>('BACKEND_LINK', '');

    let response: Response;
    try {
      response = await fetch(`${backendLink}/users-for-miidalware-used`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
    } catch {
      throw new UserDirectoryError();
    }

    if (!response.ok) {
      throw new UserDirectoryError(response.status);
    }

    return response.json();
  }
}
