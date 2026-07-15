import {
  useCallback,
  useRef,
  useState,
  type PointerEventHandler,
} from "react";

type UseSwipeToCloseOptions = {
  onClose: () => void;
  threshold?: number;
};

type SwipeStart = {
  pointerId: number;
  startedAt: number;
  y: number;
};

const MIN_FLING_DISTANCE = 24;
const MIN_FLING_VELOCITY = 0.5;

export const useSwipeToClose = ({
  onClose,
  threshold = 76,
}: UseSwipeToCloseOptions) => {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const swipeStartRef = useRef<SwipeStart | null>(null);
  const didDragRef = useRef(false);

  const resetSwipe = useCallback(() => {
    swipeStartRef.current = null;
    setDragOffset(0);
    setIsDragging(false);
  }, []);

  const handlePointerDown: PointerEventHandler<HTMLButtonElement> = useCallback(
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      swipeStartRef.current = {
        pointerId: event.pointerId,
        startedAt: event.timeStamp,
        y: event.clientY,
      };
      didDragRef.current = false;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [],
  );

  const handlePointerMove: PointerEventHandler<HTMLButtonElement> = useCallback(
    (event) => {
      const swipeStart = swipeStartRef.current;
      if (!swipeStart || swipeStart.pointerId !== event.pointerId) return;

      const nextOffset = Math.max(0, event.clientY - swipeStart.y);
      if (nextOffset > 5) didDragRef.current = true;
      setDragOffset(nextOffset);
    },
    [],
  );

  const handlePointerUp: PointerEventHandler<HTMLButtonElement> = useCallback(
    (event) => {
      const swipeStart = swipeStartRef.current;
      if (!swipeStart || swipeStart.pointerId !== event.pointerId) return;

      const distance = Math.max(0, event.clientY - swipeStart.y);
      const duration = Math.max(1, event.timeStamp - swipeStart.startedAt);
      const velocity = distance / duration;
      const shouldClose =
        distance >= threshold ||
        (distance >= MIN_FLING_DISTANCE && velocity >= MIN_FLING_VELOCITY);

      swipeStartRef.current = null;
      setIsDragging(false);

      if (shouldClose) {
        onClose();
        return;
      }

      setDragOffset(0);
    },
    [onClose, threshold],
  );

  const handlePointerCancel: PointerEventHandler<HTMLButtonElement> =
    useCallback(() => {
      didDragRef.current = true;
      resetSwipe();
    }, [resetSwipe]);

  const handleLostPointerCapture: PointerEventHandler<HTMLButtonElement> =
    useCallback(
      (event) => {
        if (swipeStartRef.current?.pointerId !== event.pointerId) return;
        didDragRef.current = true;
        resetSwipe();
      },
      [resetSwipe],
    );

  const handleClick = useCallback(() => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }

    onClose();
  }, [onClose]);

  return {
    dragOffset,
    handleClick,
    handleLostPointerCapture,
    handlePointerCancel,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    isDragging,
  };
};
