import { useCallback, useEffect, useState } from 'react';
import type { IProjectRepository } from '../domain/ports/projectRepository';
import type { ProjectManifestV1 } from '../domain/schema/manifest.schema';

export interface ProjectManifestResult {
  readonly manifest: ProjectManifestV1 | null;
  readonly isLoading: boolean;
  readonly error: Error | null;
  readonly reload: () => void;
}

export function useProjectManifest(
  slug: string,
  repository: IProjectRepository,
): ProjectManifestResult {
  const [manifest, setManifest] = useState<ProjectManifestV1 | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const reload = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setIsLoading(true);
    setError(null);

    repository
      .getManifest(slug, controller.signal)
      .then((loaded) => {
        if (!active) return;
        setManifest(loaded);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err : new Error(String(err)));
        setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, repository, reloadToken]);

  return {
    manifest,
    isLoading,
    error,
    reload,
  };
}
