import { useRef, useState } from 'react';
import { Settings, Download, Upload, Trash2, ShieldCheck, Info } from 'lucide-react';
import { PageHeader, Card, Segmented, Button, Notice, SectionTitle, Modal } from '@/components/ui';
import { useSettings, type Theme } from '@/stores/settingsStore';
import { usePharmacy } from '@/stores/pharmacyStore';
import { useLab } from '@/stores/labStore';
import { useProgress } from '@/stores/progressStore';
import { downloadBackup, importBackupText, wipeAllData } from '@/lib/persistence/backup';

export default function SettingsPage() {
  const s = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger' | 'info'; title: string; text?: string } | null>(null);
  const [confirm, setConfirm] = useState<null | 'wipe' | 'pharmacy' | 'lab' | 'progress'>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { setMsg({ tone: 'danger', title: 'Archivo demasiado grande (máx. 10 MB).' }); return; }
    const r = importBackupText(await f.text());
    setMsg(r.ok ? { tone: 'success', title: 'Respaldo restaurado correctamente.' } : { tone: 'danger', title: 'El respaldo no es válido; no se cambió nada.', text: r.errors.join(' · ') });
  };

  const doConfirm = async () => {
    if (confirm === 'wipe') { await wipeAllData(); setMsg({ tone: 'info', title: 'Se borraron todos los datos locales.' }); }
    if (confirm === 'pharmacy') { usePharmacy.getState().resetPharmacy(); setMsg({ tone: 'info', title: 'Farmacia virtual reiniciada.' }); }
    if (confirm === 'lab') { useLab.getState().reset(); setMsg({ tone: 'info', title: 'Laboratorio, farmacovigilancia e industria reiniciados.' }); }
    if (confirm === 'progress') { useProgress.getState().reset(); setMsg({ tone: 'info', title: 'Progreso académico reiniciado.' }); }
    setConfirm(null);
  };

  const CONFIRM_TEXT: Record<NonNullable<typeof confirm>, string> = {
    wipe: 'Se borrarán TODOS los datos de PHARMAVERSE 3D en este navegador (progreso, farmacia, laboratorio y preferencias). Esta acción no se puede deshacer. Considera exportar un respaldo antes.',
    pharmacy: 'Se reiniciarán el inventario, los movimientos, la caja y el turno en curso de la farmacia virtual.',
    lab: 'Se eliminarán las formulaciones guardadas, los reportes de farmacovigilancia y las decisiones de industria.',
    progress: 'Se reiniciarán XP, lecciones, exámenes, casos, logros, favoritos y metas.',
  };

  return (
    <div>
      <PageHeader icon={<Settings className="h-5 w-5" />} eyebrow="Preferencias" title="Configuración" subtitle="Apariencia, accesibilidad, datos locales y privacidad." />
      {msg && <Notice className="mb-4" tone={msg.tone} title={msg.title}>{msg.text}</Notice>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle>Apariencia y accesibilidad</SectionTitle>
          <div className="space-y-4">
            <div><p className="label mb-1">Tema</p><Segmented label="Tema" value={s.theme} onChange={(v: Theme) => s.setTheme(v)} options={[{ value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }, { value: 'system', label: 'Sistema' }]} /></div>
            <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={s.reducedMotion} onChange={(e) => s.setReducedMotion(e.target.checked)} /><span><strong>Reducir movimiento</strong><br /><span className="text-slate-500">Desactiva animaciones y la autorrotación 3D. También se respeta la preferencia del sistema operativo.</span></span></label>
            <div><p className="label mb-1">Calidad 3D</p><Segmented label="Calidad 3D" value={s.quality3d} onChange={s.setQuality3d} options={[{ value: 'alta', label: 'Alta' }, { value: 'equilibrada', label: 'Equilibrada' }, { value: 'ahorro', label: 'Ahorro' }]} /><p className="mt-1 text-xs text-slate-500">“Ahorro” reduce la resolución de las esferas y la densidad de píxeles: útil en móviles antiguos.</p></div>
          </div>
        </Card>
        <Card>
          <SectionTitle>Tus datos</SectionTitle>
          <p className="text-sm text-slate-600 dark:text-slate-300">Todo se guarda solo en este navegador (IndexedDB y localStorage). Exporta un respaldo JSON para moverlo a otro dispositivo; al importarlo se valida su estructura antes de aplicar cambios.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => { downloadBackup(); setMsg({ tone: 'success', title: 'Respaldo exportado.' }); }}><Download className="h-4 w-4" /> Exportar respaldo</Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Importar respaldo</Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Seleccionar archivo de respaldo" onChange={onFile} />
          </div>
          <div className="mt-5 space-y-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
            <p className="label">Reiniciar simuladores</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => setConfirm('pharmacy')}>Farmacia</Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirm('lab')}>Laboratorio e industria</Button>
              <Button size="sm" variant="secondary" onClick={() => setConfirm('progress')}>Progreso académico</Button>
            </div>
            <Button className="mt-2" variant="danger" onClick={() => setConfirm('wipe')}><Trash2 className="h-4 w-4" /> Borrar todos los datos</Button>
          </div>
        </Card>
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-500" /> Privacidad y seguridad</span></SectionTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Sin registro, sin cuentas, sin cookies de seguimiento ni analítica.</li>
            <li>La aplicación no envía tus datos a ningún servidor. Los formularios (p. ej., farmacovigilancia) nunca se transmiten.</li>
            <li>Los enlaces externos (DailyMed, PubChem, agencias) se abren solo si los pulsas.</li>
            <li>No introduzcas datos de pacientes reales: todos los escenarios son ficticios.</li>
            <li>No es un dispositivo médico ni sustituye el juicio profesional.</li>
          </ul>
        </Card>
        <Card>
          <SectionTitle><span className="inline-flex items-center gap-2"><Info className="h-5 w-5 text-brand-500" /> Acerca de</span></SectionTitle>
          <p className="text-sm">PHARMAVERSE 3D · plataforma educativa gratuita de ciencias farmacéuticas en español. Código abierto, sin APIs de pago. Estructuras moleculares calculadas con OpenChemLib (BSD-3).</p>
          <p className="mt-2 text-sm text-slate-500">Atajos: <span className="kbd">Ctrl</span>/<span className="kbd">⌘</span> + <span className="kbd">K</span> o <span className="kbd">/</span> para buscar.</p>
        </Card>
      </div>
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Confirmar acción" footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>Cancelar</Button><Button variant="danger" onClick={doConfirm}>Confirmar</Button></>}>
        <p className="text-sm">{confirm ? CONFIRM_TEXT[confirm] : ''}</p>
      </Modal>
    </div>
  );
}
