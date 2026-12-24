import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type RefCallback,
} from 'react';
import type { View } from 'react-native';

type ViewElement = ComponentRef<typeof View>;

/** Private to the app, so links and files dragged in from elsewhere are ignored. */
const TYPE = 'application/x-fridgechef-meal';

/**
 * Makes the link inside a view carry `id` when it is dragged. A shortcut for mice only: everything
 * that can be done by dragging must also be possible without it.
 */
export function useDragSource(id: string): RefCallback<ViewElement> | undefined {
  return useCallback(
    (view: ViewElement | null) => {
      const element = view as unknown as HTMLElement | null;
      if (!element) return;
      const start = (event: DragEvent) => {
        event.dataTransfer?.setData(TYPE, id);
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
      };
      element.addEventListener('dragstart', start);
      return () => element.removeEventListener('dragstart', start);
    },
    [id],
  );
}

/** A place to drop it. `over` is true while something that fits hovers above. */
export function useDropTarget(onDrop: (id: string) => void, enabled: boolean) {
  const [over, setOver] = useState(false);
  const latest = useRef(onDrop);
  useEffect(() => {
    latest.current = onDrop;
  });
  const ref = useCallback(
    (view: ViewElement | null) => {
      const element = view as unknown as HTMLElement | null;
      if (!element || !enabled) return;
      const fits = (event: DragEvent) => event.dataTransfer?.types.includes(TYPE) ?? false;
      const hover = (event: DragEvent) => {
        if (!fits(event)) return;
        event.preventDefault();
        setOver(true);
      };
      const leave = (event: DragEvent) => {
        if (!element.contains(event.relatedTarget as Node | null)) setOver(false);
      };
      const drop = (event: DragEvent) => {
        if (!fits(event)) return;
        event.preventDefault();
        setOver(false);
        latest.current(event.dataTransfer!.getData(TYPE));
      };
      element.addEventListener('dragover', hover);
      element.addEventListener('dragleave', leave);
      element.addEventListener('drop', drop);
      return () => {
        element.removeEventListener('dragover', hover);
        element.removeEventListener('dragleave', leave);
        element.removeEventListener('drop', drop);
      };
    },
    [enabled],
  );
  return { ref, over };
}
