import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Compass className="mx-auto h-10 w-10 text-slate-400" />
      <h1 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Página no encontrada</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">La dirección no corresponde a ningún módulo de PharmaVerse 3D.</p>
      <Link to="/" className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-600 px-4 font-medium text-white">Volver al inicio</Link>
    </div>
  );
}
