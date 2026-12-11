import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Hospital, BedDouble, AlertTriangle, ArrowRight } from 'lucide-react';
import { PageHeader, Badge, Notice, SectionTitle, Modal } from '@/components/ui';
import { CASES } from '@/data/cases/cases';
import { checkAll } from '@/engines/interactionEngine';
import { MONOGRAPH_MAP } from '@/data/drugs/monographs';
import { useProgress } from '@/stores/progressStore';
import type { ClinicalCase } from '@/types';

const WARDS = ['Medicina interna', 'Cardiología', 'Geriatría', 'Infectología'];

function alerts(c: ClinicalCase) {
  const ids = [...new Set([...c.patient.currentMedications, ...c.medications.map((m) => m.drugId).filter((x): x is string => !!x)])];
  const inter = checkAll(ids).filter((r) => r.status === 'documentada');
  const labs = c.labs.filter((l) => l.flag === 'alto' || l.flag === 'bajo');
  return { inter, labs };
}

export default function HospitalPage() {
  const [open, setOpen] = useState<ClinicalCase | null>(null);
  const caseResults = useProgress((s) => s.caseResults);
  const done = new Set(caseResults.map((r) => r.caseId));
  return (
    <div>
      <PageHeader icon={<Hospital className="h-5 w-5" />} eyebrow="Experiencia C · Clínica" title="Hospital virtual" subtitle="Planta de hospitalización con pacientes ficticios. Revisa alertas farmacoterapéuticas, valores de laboratorio y abre el caso para intervenir." />
      <Notice className="mb-4">Las alertas se generan automáticamente con la base de interacciones del simulador y los valores marcados como anormales. Representan una ronda farmacéutica conceptual.</Notice>
      {WARDS.map((w, wi) => {
        const beds = CASES.filter((_, i) => i % WARDS.length === wi);
        return (
          <section key={w} className="mb-6">
            <SectionTitle hint={`${beds.length} camas ocupadas`}>{w}</SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {beds.map((c, i) => {
                const a = alerts(c);
                const n = a.inter.length + a.labs.length;
                return (
                  <button key={c.id} type="button" onClick={() => setOpen(c)} className="card flex flex-col p-4 text-left transition hover:shadow-lift">
                    <div className="flex items-center gap-2"><BedDouble className="h-5 w-5 text-slate-500" /><span className="text-sm font-semibold">Cama {wi + 1}{String(i + 1).padStart(2, '0')}</span>{done.has(c.id) && <Badge tone="emerald">Intervenido</Badge>}{n > 0 && <Badge tone="amber" className="ml-auto"><AlertTriangle className="h-3 w-3" /> {n} alerta{n > 1 ? 's' : ''}</Badge>}</div>
                    <p className="mt-2 font-medium">{c.patient.name}</p>
                    <p className="text-xs text-slate-500">{c.patient.age} años · {c.patient.conditions.join(', ')}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.title}</p>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? `${open.patient.name}` : ''} wide footer={open && <Link to={`/casos/${open.id}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white">Abrir caso e intervenir <ArrowRight className="h-4 w-4" /></Link>}>
        {open && (() => { const a = alerts(open); return (
          <div className="space-y-3 text-sm">
            <p>{open.history}</p>
            <p><strong>Medicación:</strong> {open.medications.map((m) => m.name).join('; ')}</p>
            <SectionTitle>Alertas de la ronda</SectionTitle>
            {a.inter.length === 0 && a.labs.length === 0 && <p className="text-slate-500">Sin alertas automáticas. Eso no excluye problemas: revisa el caso completo.</p>}
            {a.inter.map((r) => <Notice key={`${r.a}${r.b}`} tone={r.interaction?.relevance === 'alta' ? 'danger' : 'warn'}>{MONOGRAPH_MAP.get(r.a)?.dci} + {MONOGRAPH_MAP.get(r.b)?.dci}: {r.interaction?.summary}</Notice>)}
            {a.labs.map((l) => <Notice key={l.name} tone="warn">{l.name}: {l.value} ({l.flag}; ref. {l.reference})</Notice>)}
          </div>
        ); })()}
      </Modal>
    </div>
  );
}
