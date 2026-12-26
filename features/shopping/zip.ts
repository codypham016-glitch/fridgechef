import { useQuery, useQueryClient } from '@tanstack/react-query';

import { readDraft, writeDraft } from '@/services/drafts';

const key = ['zip'] as const;

export const isZip = (text: string) => /^\d{5}$/.test(text);

/** Where this person shops. Stays on this device until signing out. */
export function useZip() {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const kept = await readDraft('zip');
      return typeof kept === 'string' && isZip(kept) ? kept : null;
    },
    networkMode: 'always',
    staleTime: Infinity,
  });
  function setZip(zip: string) {
    client.setQueryData(key, zip);
    void writeDraft('zip', zip);
  }
  return { zip: data ?? null, setZip };
}
