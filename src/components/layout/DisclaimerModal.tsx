import { ShieldCheck } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useSettings } from '@/stores/settingsStore';

/** Aviso inicial de uso educativo. Se muestra una vez y se guarda localmente. */
export function DisclaimerModal() {
  const accepted = useSettings((s) => s.disclaimerAccepted);
  const accept = useSettings((s) => s.acceptDisclaimer);
  return (
    <Modal open={!accepted} onClose={accept} title="Antes de empezar" footer={<Button onClick={accept}>Entendido, empezar</Button>}>
      <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300"><ShieldCheck className="h-5 w-5" /> <span className="font-medium">Simulador educativo</span></div>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>PharmaVerse 3D <strong>no es un dispositivo médico</strong> y no ofrece diagnóstico, tratamiento ni recomendaciones de dosis para personas reales.</li>
          <li>Pacientes, recetas, prescriptores, lotes y precios son <strong>ficticios</strong>.</li>
          <li>No introduzcas datos de salud reales. Tu progreso se guarda <strong>solo en este dispositivo</strong> (sin cuentas ni servidores).</li>
          <li>Los contenidos farmacológicos están marcados con su estado de verificación. Ante cualquier duda real, consulta a un profesional de la salud.</li>
        </ul>
      </div>
    </Modal>
  );
}
