import {
  addCard,
  createInitialBoard,
  deleteCard,
  moveCard,
  renameColumn,
  type BoardData,
} from '@/lib/board';

function clone(board: BoardData): BoardData {
  return structuredClone(board);
}

describe('board utilities', () => {
  it('creates 5 fixed columns with dummy data', () => {
    const board = createInitialBoard();

    expect(board.columns).toHaveLength(5);
    expect(board.columns.map((column) => column.id)).toEqual([
      'backlog',
      'research',
      'in-progress',
      'review',
      'done',
    ]);
    expect(Object.keys(board.cards).length).toBeGreaterThanOrEqual(5);
  });

  it('renames a column using trimmed title', () => {
    const board = createInitialBoard();
    const next = renameColumn(board, 'backlog', '  Ideas  ');

    expect(next.columns[0].title).toBe('Ideas');
  });

  it('adds a card only when title and details are present', () => {
    const board = createInitialBoard();
    const beforeCount = board.columns[0].cardIds.length;

    const unchanged = addCard(board, 'backlog', { title: ' ', details: 'x' });
    expect(unchanged).toBe(board);

    const next = addCard(board, 'backlog', {
      title: 'New card',
      details: 'Details',
    });

    expect(next.columns[0].cardIds).toHaveLength(beforeCount + 1);
  });

  it('deletes a card from cards map and source column', () => {
    const board = createInitialBoard();
    const sourceColumn = board.columns.find(
      (column) => column.id === 'backlog',
    );

    expect(sourceColumn).toBeDefined();
    const cardId = sourceColumn!.cardIds[0];

    const next = deleteCard(board, 'backlog', cardId);

    expect(next.cards[cardId]).toBeUndefined();
    expect(
      next.columns.find((column) => column.id === 'backlog')!.cardIds,
    ).not.toContain(cardId);
  });

  it('moves card across columns', () => {
    const board = clone(createInitialBoard());
    const cardId = board.columns[0].cardIds[0];

    const moved = moveCard(board, cardId, 'done');

    expect(
      moved.columns.find((column) => column.id === 'backlog')!.cardIds,
    ).not.toContain(cardId);
    expect(
      moved.columns.find((column) => column.id === 'done')!.cardIds,
    ).toContain(cardId);
  });

  it('reorders within same column when dropping over another card', () => {
    const board = clone(createInitialBoard());
    const backlog = board.columns.find((column) => column.id === 'backlog')!;

    if (backlog.cardIds.length < 2) {
      throw new Error('Expected at least two cards in backlog seed data');
    }

    const [first, second] = backlog.cardIds;
    const moved = moveCard(board, second, 'backlog', first);
    const nextBacklog = moved.columns.find(
      (column) => column.id === 'backlog',
    )!;

    expect(nextBacklog.cardIds[0]).toBe(second);
    expect(nextBacklog.cardIds[1]).toBe(first);
  });
});
