import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AtlasPage from '@/pages/AtlasPage';
import PharmacokineticsPage from '@/pages/PharmacokineticsPage';
import CalculationsPage from '@/pages/CalculationsPage';
import { QuestionCard } from '@/components/QuestionCard';
import { QUESTIONS } from '@/data/questions/questions';
import { useProgress } from '@/stores/progressStore';

function at(path: string, element: React.ReactNode, route = '*') {
  return render(<MemoryRouter initialEntries={[path]}><Routes><Route path={route} element={element} /></Routes></MemoryRouter>);
}

describe('Atlas', () => {
  beforeEach(() => useProgress.getState().reset());

  it('filtra por texto y permite marcar favoritos', async () => {
    const user = userEvent.setup();
    at('/atlas', <AtlasPage />);
    await user.type(screen.getByPlaceholderText(/Nombre, mecanismo/), 'amoxicilina');
    const list = screen.getAllByRole('listitem');
    expect(list.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('1 resultado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Añadir Amoxicilina a favoritos' }));
    expect(useProgress.getState().favorites).toContain('amoxicilina');
  });
});

describe('Farmacocinética', () => {
  it('muestra métricas calculadas (AUC y semivida)', () => {
    at('/farmacocinetica', <PharmacokineticsPage />);
    expect(screen.getAllByText(/AUC/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/t½|semivida/i).length).toBeGreaterThan(0);
  });
});

describe('Cálculos', () => {
  it('renderiza las calculadoras con pasos', () => {
    at('/calculos', <CalculationsPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Cálculos/);
  });
});

describe('QuestionCard', () => {
  it('opción múltiple: seleccionar y revelar explicación', async () => {
    const q = QUESTIONS.find((x) => x.type === 'opcion-multiple')!;
    let answer: unknown;
    const { rerender } = render(<QuestionCard q={q} n={1} onAnswer={(a) => { answer = a; }} reveal={false} />);
    const user = userEvent.setup();
    await user.click(screen.getByText(q.options![q.answerIndex!]!));
    expect(answer).toEqual(expect.objectContaining({ index: q.answerIndex }));
    rerender(<QuestionCard q={q} n={1} answer={answer as never} onAnswer={() => {}} reveal />);
    expect(within(document.body).getByText(q.explanation, { exact: false })).toBeInTheDocument();
  });
});
