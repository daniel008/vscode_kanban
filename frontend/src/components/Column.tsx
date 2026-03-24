'use client';

import { useMemo, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { CardData, ColumnData } from '@/lib/board';
import { KanbanCard } from '@/components/KanbanCard';

interface ColumnProps {
  column: ColumnData;
  cards: CardData[];
  onRename: (nextTitle: string) => void;
  onAddCard: (title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
  isDragging: boolean;
  delayMs: number;
}

export function Column({
  column,
  cards,
  onRename,
  onAddCard,
  onDeleteCard,
  isDragging,
  delayMs,
}: ColumnProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [newTitle, setNewTitle] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const cardIds = useMemo(() => cards.map((card) => card.id), [cards]);

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: {
      type: 'column',
      columnId: column.id,
    },
  });

  return (
    <section
      className="column-stagger flex min-h-[520px] w-[min(100%,20rem)] flex-col rounded-3xl border border-[#d0d9ef] bg-[#fdfdff] p-4 shadow-[0_24px_40px_rgb(3_33_71_/_0.08)]"
      style={{ animationDelay: `${delayMs}ms` }}
      data-testid={`column-${column.id}`}
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        {isRenaming ? (
          <form
            className="flex w-full items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              onRename(titleDraft);
              setIsRenaming(false);
            }}
          >
            <input
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
              autoFocus
              onBlur={() => {
                onRename(titleDraft);
                setIsRenaming(false);
              }}
              className="w-full rounded-xl border border-[#209dd7] bg-white px-3 py-2 text-sm font-semibold text-[#032147] outline-none"
              aria-label={`${column.title} title`}
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsRenaming(true)}
            className="w-full rounded-xl px-2 py-1 text-left text-sm font-semibold tracking-wide text-[#032147] transition hover:bg-[#edf3ff]"
            aria-label={`Rename ${column.title}`}
          >
            {column.title}
          </button>
        )}
        <span className="rounded-full border border-[#ecad0a] bg-[#fff6de] px-2 py-1 font-mono text-xs text-[#032147]">
          {cards.length}
        </span>
      </header>

      <form
        className="mb-4 rounded-2xl border border-[#e3e8f5] bg-white p-3"
        onSubmit={(event) => {
          event.preventDefault();
          onAddCard(newTitle, newDetails);
          setNewTitle('');
          setNewDetails('');
        }}
      >
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Card title"
          className="mb-2 w-full rounded-lg border border-[#d7dced] px-2 py-2 text-xs text-[#032147] outline-none focus:border-[#209dd7]"
          aria-label={`Card title for ${column.title}`}
        />
        <textarea
          value={newDetails}
          onChange={(event) => setNewDetails(event.target.value)}
          placeholder="Card details"
          rows={3}
          className="mb-3 w-full rounded-lg border border-[#d7dced] px-2 py-2 text-xs text-[#032147] outline-none focus:border-[#209dd7]"
          aria-label={`Card details for ${column.title}`}
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-[#753991] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#5e2f75]"
        >
          Add Card
        </button>
      </form>

      <div
        ref={setNodeRef}
        className={`flex min-h-24 flex-1 flex-col gap-3 rounded-2xl border border-dashed p-2 transition ${
          isOver
            ? 'scale-[1.012] border-[#209dd7] bg-[#eef8ff] shadow-[inset_0_0_0_1px_rgb(32_157_215_/_0.35)]'
            : isDragging
              ? 'border-[#aac8ea] bg-[#f4f9ff]'
              : 'border-[#e0e6f6] bg-[#f8faff]'
        }`}
      >
        {isOver ? (
          <div className="drop-hint mb-1 rounded-xl border border-[#b4dcf3] bg-[#e6f6ff] px-2 py-1 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-[#209dd7]">
            Drop Here
          </div>
        ) : null}
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              columnId={column.id}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>
      </div>
    </section>
  );
}
