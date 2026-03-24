'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import type { CardData } from '@/lib/board';

interface KanbanCardProps {
  card: CardData;
  columnId: string;
  onDelete: (cardId: string) => void;
}

export function KanbanCard({ card, columnId, onDelete }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      columnId,
    },
    transition: {
      duration: 220,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={clsx(
        'group rounded-2xl border border-[#d8dfef] bg-white px-4 py-4 shadow-[0_12px_22px_rgb(3_33_71_/_0.08)] cursor-grab active:cursor-grabbing',
        'transition duration-200 ease-out',
        isDragging
          ? 'scale-[1.02] opacity-30 shadow-[0_24px_46px_rgb(3_33_71_/_0.18)]'
          : 'hover:-translate-y-0.5 hover:shadow-[0_18px_30px_rgb(3_33_71_/_0.12)]',
        isOver && !isDragging && 'ring-2 ring-[#209dd7]/45 ring-offset-2',
      )}
      data-testid={`card-${card.id}`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight text-[#032147]">
          {card.title}
        </h3>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(card.id);
          }}
          className="rounded-full border border-[#e2e6f2] px-2 py-1 text-[11px] font-medium text-[#753991] transition hover:border-[#753991] hover:bg-[#f8f1fc]"
          aria-label={`Delete ${card.title}`}
        >
          Delete
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-[#888888]">{card.details}</p>
    </article>
  );
}
