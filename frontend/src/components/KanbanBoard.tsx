'use client';

import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  DragEndEvent,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Column } from '@/components/Column';
import {
  addCard,
  createInitialBoard,
  deleteCard,
  moveCard,
  renameColumn,
  type BoardData,
  type ColumnId,
} from '@/lib/board';

function getColumnIdFromDropTarget(
  board: BoardData,
  overId: string,
): ColumnId | null {
  if (overId.startsWith('column-')) {
    return overId.replace('column-', '') as ColumnId;
  }

  const owner = board.columns.find((column) => column.cardIds.includes(overId));
  return owner?.id ?? null;
}

export function KanbanBoard() {
  const [board, setBoard] = useState<BoardData>(() => createInitialBoard());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const columnCards = useMemo(() => {
    return board.columns.map((column) => ({
      column,
      cards: column.cardIds
        .map((cardId) => board.cards[cardId])
        .filter(Boolean),
    }));
  }, [board]);

  const activeCard = activeCardId ? board.cards[activeCardId] : null;
  const isDragging = activeCardId !== null;

  const collisionDetection = (args: Parameters<typeof closestCenter>[0]) => {
    const pointerTargets = pointerWithin(args);

    if (pointerTargets.length > 0) {
      return pointerTargets;
    }

    const intersectionTargets = rectIntersection(args);

    if (intersectionTargets.length > 0) {
      return intersectionTargets;
    }

    return closestCenter(args);
  };

  function onDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function onDragCancel() {
    setActiveCardId(null);
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over) {
      return;
    }

    const activeCardId = String(active.id);
    const overId = String(over.id);
    const overColumnId = getColumnIdFromDropTarget(board, overId);

    if (!overColumnId) {
      return;
    }

    setBoard((current) =>
      moveCard(
        current,
        activeCardId,
        overColumnId,
        overId.startsWith('column-') ? undefined : overId,
      ),
    );
  }

  return (
    <main className="app-shell flex min-h-screen w-full flex-col px-5 py-6 md:px-8 md:py-8">
      <section className="board-enter relative mx-auto flex w-full max-w-[1700px] flex-1 flex-col rounded-[2rem] border border-[#d5deef] bg-white/85 p-5 shadow-[0_20px_60px_rgb(3_33_71_/_0.18)] backdrop-blur md:p-7">
        <header className="mb-6 flex flex-col gap-3 border-b border-[#e0e7f7] pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#209dd7]">
              Kanban MVP Board
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-[#032147] md:text-4xl">
              Flowboard Sprint Room
            </h1>
          </div>
          <p className="max-w-lg text-sm leading-6 text-[#888888]">
            Drag cards across fixed stages, rename columns inline, and keep
            momentum with lightweight planning.
          </p>
        </header>

        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={onDragStart}
          onDragCancel={onDragCancel}
          onDragEnd={onDragEnd}
        >
          <div className="grid grid-cols-1 gap-4 overflow-x-auto pb-2 sm:grid-cols-2 xl:grid-cols-5">
            {columnCards.map(({ column, cards }, index) => (
              <Column
                key={column.id}
                column={column}
                cards={cards}
                onRename={(nextTitle) => {
                  setBoard((current) =>
                    renameColumn(current, column.id, nextTitle),
                  );
                }}
                onAddCard={(title, details) => {
                  setBoard((current) =>
                    addCard(current, column.id, { title, details }),
                  );
                }}
                onDeleteCard={(cardId) => {
                  setBoard((current) => deleteCard(current, column.id, cardId));
                }}
                isDragging={isDragging}
                delayMs={80 * index}
              />
            ))}
          </div>
          <DragOverlay>
            {activeCard ? (
              <article className="drag-overlay-card rounded-2xl border border-[#209dd7] bg-white px-4 py-4 shadow-[0_28px_60px_rgb(3_33_71_/_0.24)]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold tracking-tight text-[#032147]">
                    {activeCard.title}
                  </h3>
                  <span className="rounded-full bg-[#eef8ff] px-2 py-1 font-mono text-[10px] uppercase tracking-wide text-[#209dd7]">
                    Moving
                  </span>
                </div>
                <p className="text-xs leading-5 text-[#888888]">
                  {activeCard.details}
                </p>
              </article>
            ) : null}
          </DragOverlay>
        </DndContext>
      </section>
    </main>
  );
}
