import { useQuery, useQueryClient } from '@tanstack/react-query';

import { readDraft, writeDraft } from '@/services/drafts';

const key = ['chosen-store'] as const;

/** The store this person is shopping at now. Stays on this device until signing out. */
export function useChosenStore() {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const kept = await readDraft('store');
      return typeof kept === 'string' ? kept : null;
    },
    networkMode: 'always',
    staleTime: Infinity,
  });
  async function choose(store: string | null) {
    client.setQueryData(key, store);
    await writeDraft('store', store);
  }
  return { store: data ?? null, choose };
}
