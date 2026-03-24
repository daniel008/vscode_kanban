export type ColumnId =
  | 'backlog'
  | 'research'
  | 'in-progress'
  | 'review'
  | 'done';

export interface CardData {
  id: string;
  title: string;
  details: string;
}

export interface ColumnData {
  id: ColumnId;
  title: string;
  cardIds: string[];
}

export interface BoardData {
  columns: ColumnData[];
  cards: Record<string, CardData>;
}

export interface AddCardInput {
  title: string;
  details: string;
}

function generateCardId(): string {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    'randomUUID' in globalThis.crypto
  ) {
    return `card-${globalThis.crypto.randomUUID()}`;
  }

  return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const EMPTY_BOARD: BoardData = {
  columns: [
    { id: 'backlog', title: 'Backlog', cardIds: [] },
    { id: 'research', title: 'Research', cardIds: [] },
    { id: 'in-progress', title: 'In Progress', cardIds: [] },
    { id: 'review', title: 'Review', cardIds: [] },
    { id: 'done', title: 'Done', cardIds: [] },
  ],
  cards: {},
};

export function createInitialBoard(): BoardData {
  const board = structuredClone(EMPTY_BOARD);

  const seededCards: Array<{ columnId: ColumnId; card: CardData }> = [
    {
      columnId: 'backlog',
      card: {
        id: 'card-1',
        title: 'Map onboarding flow',
        details: 'Draft a clean first-run experience for new team members.',
      },
    },
    {
      columnId: 'backlog',
      card: {
        id: 'card-2',
        title: 'Copy pass for release notes',
        details: 'Rewrite highlights with concise customer-facing language.',
      },
    },
    {
      columnId: 'research',
      card: {
        id: 'card-3',
        title: 'Interview 3 pilot users',
        details: 'Capture blockers and confidence ratings after first task.',
      },
    },
    {
      columnId: 'in-progress',
      card: {
        id: 'card-4',
        title: 'Polish dashboard cards',
        details: 'Align spacing, hierarchy, and hover states across cards.',
      },
    },
    {
      columnId: 'review',
      card: {
        id: 'card-5',
        title: 'Validate analytics events',
        details:
          'Confirm all interaction events fire once with expected payload.',
      },
    },
    {
      columnId: 'done',
      card: {
        id: 'card-6',
        title: 'Set design tokens',
        details: 'Ship final color and typography tokens into app styles.',
      },
    },
  ];

  for (const item of seededCards) {
    board.cards[item.card.id] = item.card;
    const column = board.columns.find(
      (candidate) => candidate.id === item.columnId,
    );

    if (column) {
      column.cardIds.push(item.card.id);
    }
  }

  return board;
}

export function renameColumn(
  board: BoardData,
  columnId: ColumnId,
  title: string,
): BoardData {
  const nextTitle = title.trim();

  if (!nextTitle) {
    return board;
  }

  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === columnId ? { ...column, title: nextTitle } : column,
    ),
  };
}

export function addCard(
  board: BoardData,
  columnId: ColumnId,
  input: AddCardInput,
): BoardData {
  const nextTitle = input.title.trim();
  const nextDetails = input.details.trim();

  if (!nextTitle || !nextDetails) {
    return board;
  }

  const id = generateCardId();

  return {
    cards: {
      ...board.cards,
      [id]: {
        id,
        title: nextTitle,
        details: nextDetails,
      },
    },
    columns: board.columns.map((column) =>
      column.id === columnId
        ? { ...column, cardIds: [...column.cardIds, id] }
        : column,
    ),
  };
}

export function deleteCard(
  board: BoardData,
  columnId: ColumnId,
  cardId: string,
): BoardData {
  if (!board.cards[cardId]) {
    return board;
  }

  const cards = { ...board.cards };
  delete cards[cardId];

  return {
    cards,
    columns: board.columns.map((column) =>
      column.id === columnId
        ? { ...column, cardIds: column.cardIds.filter((id) => id !== cardId) }
        : column,
    ),
  };
}

function findColumnIdByCard(board: BoardData, cardId: string): ColumnId | null {
  const column = board.columns.find((candidate) =>
    candidate.cardIds.includes(cardId),
  );
  return column?.id ?? null;
}

function insertAt<T>(items: T[], index: number, item: T): T[] {
  return [...items.slice(0, index), item, ...items.slice(index)];
}

export function moveCard(
  board: BoardData,
  activeCardId: string,
  overColumnId: ColumnId,
  overCardId?: string,
): BoardData {
  const sourceColumnId = findColumnIdByCard(board, activeCardId);

  if (!sourceColumnId) {
    return board;
  }

  const sourceColumn = board.columns.find(
    (column) => column.id === sourceColumnId,
  );
  const destinationColumn = board.columns.find(
    (column) => column.id === overColumnId,
  );

  if (!sourceColumn || !destinationColumn) {
    return board;
  }

  if (sourceColumnId === overColumnId && overCardId === activeCardId) {
    return board;
  }

  const sourceIds = sourceColumn.cardIds.filter((id) => id !== activeCardId);
  const overIndex = overCardId
    ? destinationColumn.cardIds.indexOf(overCardId)
    : -1;
  const destinationWithoutActive =
    sourceColumnId === overColumnId ? sourceIds : destinationColumn.cardIds;

  const destinationIds =
    overIndex >= 0
      ? insertAt(destinationWithoutActive, overIndex, activeCardId)
      : [...destinationWithoutActive, activeCardId];

  if (sourceColumnId === overColumnId) {
    return {
      ...board,
      columns: board.columns.map((column) =>
        column.id === sourceColumnId
          ? { ...column, cardIds: destinationIds }
          : column,
      ),
    };
  }

  return {
    ...board,
    columns: board.columns.map((column) => {
      if (column.id === sourceColumnId) {
        return { ...column, cardIds: sourceIds };
      }

      if (column.id === overColumnId) {
        return { ...column, cardIds: destinationIds };
      }

      return column;
    }),
  };
}
