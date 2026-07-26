import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IProjectDetailsClient } from './abstraction/IProjectDetailsClient';

const LOOKUP_TIMEOUT_MS = 10_000;

@Injectable()
export class ProjectDetailsClient implements IProjectDetailsClient {
  constructor(private readonly config: ConfigService) {}

  async findByName(
    projectName: string,
    authorization?: string,
  ): Promise<unknown> {
    const backendLink = this.config.get<string>('BACKEND_LINK', '');
    const url = new URL(`${backendLink}/project-by-name`);
    url.searchParams.set('project_name', projectName);

    try {
      const response = await fetch(url, {
        headers: authorization ? { Authorization: authorization } : {},
        signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
      });

      if (!response.ok) return null;

      const body = (await response.json()) as { data?: unknown };
      return body?.data ?? null;
    } catch {
      // A failed lookup must not break the events response.
      return null;
    }
  }
}
