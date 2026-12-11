import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { useSystemStore } from './stores/useSystemStore';

describe('App Shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'dark';
    useSystemStore.setState({ activeTab: 'status', theme: 'dark' });
  });

  it('affiche la fenêtre de statut par défaut et permet de changer d’onglet', () => {
    render(<App />);
    expect(screen.getByText('Fenêtre de Statut')).toBeInTheDocument();

    const financesButtons = screen.getAllByRole('button', { name: /finances/i });
    fireEvent.click(financesButtons[0]);

    expect(screen.getByText('Module Finances')).toBeInTheDocument();
  });

  it('place Dettes & Créances dans le module Finances', () => {
    render(<App />);
    const financesButtons = screen.getAllByRole('button', { name: /finances/i });
    fireEvent.click(financesButtons[0]);

    const loansTab = screen.getByRole('button', { name: /dettes & créances/i });
    fireEvent.click(loansTab);

    expect(screen.getByText('Prêts & Dettes')).toBeInTheDocument();
  });

  it('permet de basculer entre mode sombre et mode clair dans Réglages', () => {
    render(<App />);
    const settingsButtons = screen.getAllByRole('button', { name: /réglages/i });
    fireEvent.click(settingsButtons[0]);

    fireEvent.click(screen.getByRole('radio', { name: /mode clair/i }));
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.click(screen.getByRole('radio', { name: /mode sombre/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
