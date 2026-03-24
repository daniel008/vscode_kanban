import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KanbanBoard } from '@/components/KanbanBoard';

describe('KanbanBoard', () => {
  it('renders all five default columns', () => {
    render(<KanbanBoard />);

    expect(screen.getByTestId('column-backlog')).toBeInTheDocument();
    expect(screen.getByTestId('column-research')).toBeInTheDocument();
    expect(screen.getByTestId('column-in-progress')).toBeInTheDocument();
    expect(screen.getByTestId('column-review')).toBeInTheDocument();
    expect(screen.getByTestId('column-done')).toBeInTheDocument();
  });

  it('adds and deletes a card in backlog', async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.type(
      screen.getByLabelText('Card title for Backlog'),
      'Test card',
    );
    await user.type(
      screen.getByLabelText('Card details for Backlog'),
      'Card details text',
    );
    await user.click(screen.getAllByRole('button', { name: 'Add Card' })[0]);

    const cardHeading = screen.getByRole('heading', { name: 'Test card' });
    expect(cardHeading).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Test card' }));
    expect(
      screen.queryByRole('heading', { name: 'Test card' }),
    ).not.toBeInTheDocument();
  });

  it('renames a column inline', async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole('button', { name: 'Rename Backlog' }));
    const input = screen.getByLabelText('Backlog title');
    await user.clear(input);
    await user.type(input, 'Ideas');
    await user.tab();

    expect(
      screen.getByRole('button', { name: 'Rename Ideas' }),
    ).toBeInTheDocument();
  });
});
