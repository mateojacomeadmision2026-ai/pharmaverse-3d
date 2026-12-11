import { useMemo, useState } from 'react';
import { FileText, UserRound, AlertTriangle, CheckCircle2, XCircle, Pill, Snowflake } from 'lucide-react';
import { Button, Badge, Notice, SectionTitle } from '@/components/ui';
import { RX_TEMPLATES, buildPrescription } from '@/data/pharmacy/scenarios';
import { PATIENT_MAP, PRODUCTS, PRODUCT_MAP, LOCATION_LABELS } from '@/data/pharmacy/catalog';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { reviewPrescription, gradeReview, ISSUE_LABELS, DECISION_LABELS, type RxDecision, type ReviewGrade } from '@/engines/prescriptionReviewEngine';
import { evaluateDispensing } from '@/engines/shiftEngine';
import { isExpired, daysToExpiry } from '@/engines/inventoryEngine';
import { usePharmacy } from '@/stores/pharmacyStore';
import type { EventResult } from '@/engines/shiftEngine';
import type { PrescriptionIssueKind } from '@/types';
import { dateEs, money } from '@/lib/format';
import { cn } from '@/lib/cn';

const ISSUE_KINDS = Object.keys(ISSUE_LABELS) as PrescriptionIssueKind[];
const DECISIONS = Object.keys(DECISION_LABELS) as RxDecision[];

/** Atención de una receta ficticia: revisión → decisión → (si procede) selección de producto y lote. */
export function RxEvent({ rxId, index, onDone }: { rxId: string; index: number; onDone: (r: EventResult) => void }) {
  const ph = usePharmacy();
  const tpl = RX_TEMPLATES.find((t) => t.id === rxId)!;
  const rx = useMemo(() => buildPrescription(tpl, ph.simDate), [tpl, ph.simDate]);
  const patient = PATIENT_MAP.get(rx.patientId)!;
  const expected = useMemo(() => reviewPrescription(rx, patient, PRODUCTS, ph.simDate), [rx, patient, ph.simDate]);
  const [marked, setMarked] = useState<PrescriptionIssueKind[]>([]);
  const [decision, setDecision] = useState<RxDecision | null>(null);
  const [grade, setGrade] = useState<ReviewGrade | null>(null);
  const [picks, setPicks] = useState<Record<number, { productId: string; batchId: string }>>({});
  const [dispNotes, setDispNotes] = useState<{ points: number; max: number; notes: string[] } | null>(null);

  const willDispense = grade?.decisionCorrect && (decision === 'dispensar' || decision === 'dispensar-con-orientacion');
  const toggle = (k: PrescriptionIssueKind) => setMarked((m) => (m.includes(k) ? m.filter((x) => x !== k) : [...m, k]));

  const submitReview = () => {
    if (!decision) return;
    setGrade(gradeReview(expected, marked, decision));
  };

  const finish = (extra?: { points: number; max: number; notes: string[] }) => {
    const g = grade!;
    const notes = [
      ...(g.detected.length ? [`Detectaste: ${g.detected.map((k) => ISSUE_LABELS[k]).join(', ')}.`] : []),
      ...(g.missed.length ? [`No detectaste: ${g.missed.map((k) => ISSUE_LABELS[k]).join(', ')}.`] : []),
      ...(g.falsePositives.length ? [`Marcaste sin motivo: ${g.falsePositives.map((k) => ISSUE_LABELS[k]).join(', ')}.`] : []),
      g.decisionCorrect ? `Decisión adecuada: ${DECISION_LABELS[decision!]}.` : `Decisión inadecuada. Se esperaba: ${expected.acceptableDecisions.map((d) => DECISION_LABELS[d]).join(' o ')}.`,
      ...(extra?.notes ?? []),
    ];
    const points = g.score + (extra?.points ?? 0);
    const max = g.maxScore + (extra?.max ?? 0);
    onDone({ index, points, max, notes, ok: g.decisionCorrect && g.missed.length === 0 && (!extra || extra.points === extra.max) });
  };

  const dispense = () => {
    const results = rx.items.map((it, i) => {
      const pick = picks[i];
      const acceptable = expected.matches[i]?.map((p) => p.id) ?? [];
      const batch = ph.batches.find((b) => b.id === pick?.batchId);
      const inv = { batches: ph.batches, movements: ph.movements };
      const check = evaluateDispensing(inv, ph.simDate, pick?.productId ?? '', acceptable, batch);
      const product = PRODUCT_MAP.get(pick?.productId ?? '');
      const coldBreak = product?.storage === 'refrigeracion' && batch?.location !== 'refrigerador';
      if (batch && !coldBreak && acceptable.includes(pick!.productId)) {
        const r = ph.sell(pick!.productId, it.quantity ?? 1, { batchId: batch.id, source: 'turno' });
        if (!r.ok) check.notes.push(`No se pudo dispensar: ${r.error}`);
        else check.notes.push(`Venta registrada: ${it.quantity ?? 1} × ${product?.name} (${money((product?.price ?? 0) * (it.quantity ?? 1))}, precio ficticio).`);
      } else if (coldBreak) {
        check.notes.push('No se registró la venta: el lote elegido no garantizaba la cadena de frío.');
      }
      return check;
    });
    const agg = { points: results.reduce((s, r) => s + r.points, 0), max: results.reduce((s, r) => s + r.max, 0), notes: results.flatMap((r) => r.notes) };
    setDispNotes(agg);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10" aria-label="Paciente">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"><UserRound className="h-4 w-4" /> Paciente (ficticio)</p>
          <p className="font-medium">{patient.name}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{patient.age} años · {patient.sex === 'F' ? 'Mujer' : 'Hombre'}{patient.weightKg ? ` · ${patient.weightKg} kg` : ''}</p>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div><dt className="inline font-medium">Alergias: </dt><dd className="inline">{patient.allergies.length ? patient.allergies.map((a) => <Badge key={a} tone="rose" className="mr-1">{a}</Badge>) : 'Ninguna conocida'}</dd></div>
            <div><dt className="inline font-medium">Condiciones: </dt><dd className="inline">{patient.conditions.join(', ') || '—'}</dd></div>
            <div><dt className="inline font-medium">Medicación actual: </dt><dd className="inline">{patient.currentMedications.map((m) => MONOGRAPH_MAP.get(m)?.dci ?? m).join(', ') || 'Ninguna'}</dd></div>
            {patient.notes && <div><dt className="inline font-medium">Notas: </dt><dd className="inline">{patient.notes}</dd></div>}
          </dl>
        </section>
        <section className="relative overflow-hidden rounded-2xl bg-[#fffdf6] p-4 text-slate-800 ring-1 ring-amber-200 dark:bg-[#1d1a12] dark:text-amber-50 dark:ring-amber-400/20" aria-label="Receta">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><FileText className="h-4 w-4" /> Receta {rx.id} <span className="text-xs font-normal opacity-70">(ficticia)</span></p>
          <p className="text-sm"><span className="opacity-70">Fecha:</span> {dateEs(rx.date)}</p>
          <p className="text-sm"><span className="opacity-70">Prescriptor:</span> {rx.prescriber || <em className="text-rose-600">sin nombre</em>} · <span className="opacity-70">Registro:</span> {rx.prescriberLicense || <em className="text-rose-600">no consta</em>}</p>
          <ol className="mt-3 space-y-2 border-t border-dashed border-amber-300 pt-3 dark:border-amber-400/30">
            {rx.items.map((it, i) => (
              <li key={i} className="text-sm">
                <p className="font-semibold">℞ {it.medication} {it.strength ?? <em className="font-normal text-rose-600">[sin concentración]</em>} — {it.form ?? <em className="font-normal text-rose-600">[sin forma]</em>}</p>
                <p>{it.route ? `${it.route}. ` : ''}{it.instructions ?? <em className="text-rose-600">[sin instrucciones]</em>}</p>
                <p className="opacity-70">Cantidad: {it.quantity ?? <em className="text-rose-600">no consta</em>} envase(s)</p>
              </li>
            ))}
          </ol>
          {rx.observations && <p className="mt-2 text-xs opacity-70">Obs.: {rx.observations}</p>}
        </section>
      </div>

      {!grade && (
        <section className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10">
          <SectionTitle hint="Marca todo lo que detectes">1 · Revisión farmacéutica</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {ISSUE_KINDS.map((k) => (
              <label key={k} className={cn('flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 dark:bg-ink-900', marked.includes(k) ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
                <input type="checkbox" checked={marked.includes(k)} onChange={() => toggle(k)} /> {ISSUE_LABELS[k]}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">Si no hay ningún problema, no marques nada.</p>
          <SectionTitle>2 · Decisión</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Decisión sobre la receta">
            {DECISIONS.map((d) => (
              <label key={d} className={cn('flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm ring-1 dark:bg-ink-900', decision === d ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
                <input type="radio" name={`dec-${rx.id}`} checked={decision === d} onChange={() => setDecision(d)} /> {DECISION_LABELS[d]}
              </label>
            ))}
          </div>
          <Button className="mt-4" onClick={submitReview} disabled={!decision}>Confirmar revisión</Button>
        </section>
      )}

      {grade && (
        <section className="space-y-3">
          <Notice tone={grade.decisionCorrect && !grade.missed.length ? 'success' : 'warn'} title={`Revisión: ${grade.score}/${grade.maxScore} puntos`}>
            {grade.decisionCorrect ? 'Tu decisión es adecuada.' : `Se esperaba: ${expected.acceptableDecisions.map((d) => DECISION_LABELS[d]).join(' o ')}.`}
          </Notice>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10">
            <p className="mb-2 text-sm font-semibold">Hallazgos del revisor automático</p>
            {expected.issues.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">No se detectaron problemas en la base del simulador.</p> : (
              <ul className="space-y-1.5 text-sm">
                {expected.issues.map((iss, i) => (
                  <li key={i} className="flex gap-2">
                    {marked.includes(iss.kind) ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-label="Detectado" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-label="No detectado" />}
                    <span><Badge tone={iss.severity === 'critico' ? 'rose' : iss.severity === 'precaucion' ? 'amber' : 'slate'}>{ISSUE_LABELS[iss.kind]}</Badge> {iss.message}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 rounded-xl bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-500/10 dark:text-brand-100"><strong>Enseñanza:</strong> {tpl.teaching}</p>
          </div>

          {willDispense && !dispNotes && (
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10">
              <SectionTitle hint="Producto correcto + lote según FEFO">3 · Dispensación</SectionTitle>
              {rx.items.map((it, i) => {
                const candidates = PRODUCTS.filter((p) => p.drugId === it.drugId);
                const pick = picks[i];
                const batches = ph.batches.filter((b) => b.productId === pick?.productId && b.quantity > 0 && b.location !== 'cuarentena').sort((x, y) => x.expiry.localeCompare(y.expiry));
                return (
                  <div key={i} className="mb-4 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-ink-900 dark:ring-white/10">
                    <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Pill className="h-4 w-4" /> {it.medication} {it.strength} — {it.form}</p>
                    <label className="label mb-1 block" htmlFor={`prod-${i}`}>Producto del catálogo</label>
                    <select id={`prod-${i}`} className="input" value={pick?.productId ?? ''} onChange={(e) => setPicks((p) => ({ ...p, [i]: { productId: e.target.value, batchId: '' } }))}>
                      <option value="">— Seleccionar —</option>
                      {candidates.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.strength} · {p.form}</option>)}
                    </select>
                    {pick?.productId && (
                      <fieldset className="mt-3">
                        <legend className="label mb-1">Lote</legend>
                        {batches.length === 0 && <p className="text-sm text-rose-600">Sin existencias de este producto.</p>}
                        <div className="grid gap-1.5">
                          {batches.map((b) => {
                            const exp = isExpired(b, ph.simDate);
                            return (
                              <label key={b.id} className={cn('flex cursor-pointer flex-wrap items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm ring-1', pick.batchId === b.id ? 'ring-brand-500' : 'ring-slate-200 dark:ring-white/10')}>
                                <input type="radio" name={`batch-${i}`} checked={pick.batchId === b.id} disabled={exp} onChange={() => setPicks((p) => ({ ...p, [i]: { ...pick, batchId: b.id } }))} />
                                <span className="font-mono">{b.lot}</span>
                                <span>vence {dateEs(b.expiry)}</span>
                                <Badge tone={exp ? 'rose' : daysToExpiry(b, ph.simDate) < 90 ? 'amber' : 'slate'}>{exp ? 'Caducado' : `${daysToExpiry(b, ph.simDate)} días`}</Badge>
                                <Badge tone={b.location === 'refrigerador' ? 'sim' : 'slate'}>{b.location === 'refrigerador' && <Snowflake className="h-3 w-3" />}{LOCATION_LABELS[b.location]}</Badge>
                                <span className="text-xs text-slate-500">{b.quantity} u.</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}
                  </div>
                );
              })}
              <Button onClick={dispense} disabled={rx.items.some((_, i) => !picks[i]?.batchId)}>Dispensar y cobrar</Button>
            </div>
          )}

          {dispNotes && (
            <Notice tone={dispNotes.points === dispNotes.max ? 'success' : 'warn'} title={`Dispensación: ${dispNotes.points}/${dispNotes.max} puntos`}>
              <ul className="list-disc pl-4">{dispNotes.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            </Notice>
          )}

          {(!willDispense || dispNotes) && <Button onClick={() => finish(dispNotes ?? undefined)}>Registrar y continuar</Button>}
          {grade.decisionCorrect === false && <p className="flex items-center gap-1.5 text-xs text-slate-500"><AlertTriangle className="h-3.5 w-3.5" /> Con una decisión inadecuada no se pasa a la dispensación.</p>}
        </section>
      )}
    </div>
  );
}
