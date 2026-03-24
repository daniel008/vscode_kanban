'use client';

import { useSyncExternalStore } from 'react';
import { KanbanBoard } from '@/components/KanbanBoard';

export function KanbanBoardMount() {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <main className="app-shell flex min-h-screen w-full flex-col px-5 py-6 md:px-8 md:py-8">
        <section className="relative mx-auto flex w-full max-w-[1700px] flex-1 flex-col rounded-[2rem] border border-[#d5deef] bg-white/85 p-5 shadow-[0_20px_60px_rgb(3_33_71_/_0.18)] backdrop-blur md:p-7" />
      </main>
    );
  }

  return <KanbanBoard />;
}
