import { useCallback, useState } from 'react';

import type { StormReport } from '../models/types';
import { stormRepository } from '../storage/stormRepository';

/**
 * View-model for the storm-report list and map screens. Screens call
 * `reload` when they gain focus so newly documented storms appear without
 * any global state library.
 */
export function useStormReports() {
  const [reports, setReports] = useState<StormReport[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setReports(await stormRepository.getAll());
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    await stormRepository.remove(id);
    setReports((prev) => prev.filter((report) => report.id !== id));
  }, []);

  return { reports, loading, reload, remove };
}
