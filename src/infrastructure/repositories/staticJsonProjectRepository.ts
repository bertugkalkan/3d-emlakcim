import type { IProjectRepository } from '../../domain/ports/projectRepository';
import {
  ProjectManifestV1Schema,
  type ProjectManifestV1,
} from '../../domain/schema/manifest.schema';
import { withBaseUrl } from '../config/baseUrl';

export class StaticJsonProjectRepository implements IProjectRepository {
  private readonly basePath: string;

  constructor(basePath = '/data') {
    this.basePath = withBaseUrl(basePath).replace(/\/+$/, '');
  }

  async getManifest(slug: string, signal?: AbortSignal): Promise<ProjectManifestV1> {
    const safeSlug = encodeURIComponent(slug);
    const response = await fetch(`${this.basePath}/${safeSlug}.v1.json`, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to load static manifest "${slug}" (HTTP ${response.status} ${response.statusText})`,
      );
    }

    const rawJson: unknown = await response.json();
    return ProjectManifestV1Schema.parse(rawJson);
  }
}
