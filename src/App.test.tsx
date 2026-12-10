import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { useSystemStore } from './stores/useSystemStore';

describe('App Shell', () => {
  beforeEach(() => {
    useSystemStore.setState({ activeTab: 'status' });
  });

  it('affiche la fenêtre de statut par défaut et permet de changer d’onglet', () => {
    render(<App />);
    expect(screen.getByText('Fenêtre de Statut')).toBeInTheDocument();

    const financesButtons = screen.getAllByRole('button', { name: /finances/i });
    fireEvent.click(financesButtons[0]);

    expect(screen.getByText('Module Finances')).toBeInTheDocument();
  });
});
