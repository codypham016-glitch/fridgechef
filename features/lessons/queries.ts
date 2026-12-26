import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchLessonsDone, finishLesson, type LessonDone } from '@/services/lessons';

const lessonsKey = ['lessons'] as const;

export const useLessonsDone = () => useQuery({ queryKey: lessonsKey, queryFn: fetchLessonsDone });

export function useFinishLesson() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: finishLesson,
    onSuccess: (_, done) => {
      client.setQueryData<LessonDone[]>(lessonsKey, (known) =>
        known && !known.some(({ lesson }) => lesson === done.lesson) ? [...known, done] : known,
      );
      return client.invalidateQueries({ queryKey: lessonsKey });
    },
  });
}
