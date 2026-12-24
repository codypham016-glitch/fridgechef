import type { ComponentRef, RefCallback } from 'react';
import type { View } from 'react-native';

type ViewRef = RefCallback<ComponentRef<typeof View>>;

/** Dragging with a mouse exists only in browsers. See use-drag.web.ts. */
export const useDragSource = (_id: string): ViewRef | undefined => undefined;

export const useDropTarget = (
  _onDrop: (id: string) => void,
  _enabled: boolean,
): { ref: ViewRef | undefined; over: boolean } => ({ ref: undefined, over: false });
