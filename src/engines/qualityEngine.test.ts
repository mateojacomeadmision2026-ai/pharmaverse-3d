import { describe, it, expect } from 'vitest';
import { BATCHES, evaluateBatch, controlChartData, controlViolations, recallScenario, checkSpec, SPECS } from './qualityEngine';

describe('qualityEngine', () => {
  it('la sugerencia del motor coincide con la decisión esperada de cada lote didáctico', () => {
    for (const b of BATCHES) expect(evaluateBatch(b).suggested, b.id).toBe(b.expected);
  });
  it('verifica límites de especificación', () => {
    const val = SPECS.find((s) => s.id === 'valoracion')!;
    expect(checkSpec(val, 95)).toBe(true);
    expect(checkSpec(val, 94.9)).toBe(false);
    expect(checkSpec(SPECS.find((s) => s.id === 'aspecto')!, false)).toBe(false);
  });
  it('el gráfico de control es determinista y detecta un desplazamiento', () => {
    expect(controlChartData(5)).toEqual(controlChartData(5));
    const stable = controlChartData(5, 30, 100, 1);
    const shifted = controlChartData(5, 30, 100, 1, 10, 5);
    expect(controlViolations(shifted.points, 100, 103, 97).length).toBeGreaterThan(controlViolations(stable.points, 100, 103, 97).length);
    const run = Array.from({ length: 8 }, (_, i) => ({ i: i + 1, y: 100.5 }));
    expect(controlViolations(run, 100, 103, 97).some((v) => v.rule.includes('8 puntos'))).toBe(true);
  });
  it('la retirada siempre incluye al menos un destinatario del lote afectado', () => {
    for (let s = 1; s < 20; s++) {
      const r = recallScenario(s);
      expect(r.records.some((d) => d.lot === r.affected)).toBe(true);
    }
  });
});
