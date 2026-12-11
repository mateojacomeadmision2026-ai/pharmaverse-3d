import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { usePreferencesEffect } from '@/hooks/usePreferences';
import { usePharmacy } from '@/stores/pharmacyStore';

const Home = lazy(() => import('@/pages/HomePage'));
const University = lazy(() => import('@/pages/UniversityPage'));
const Lesson = lazy(() => import('@/pages/LessonPage'));
const Pharmacy = lazy(() => import('@/pages/pharmacy/PharmacyPage'));
const Atlas = lazy(() => import('@/pages/AtlasPage'));
const DrugDetail = lazy(() => import('@/pages/DrugDetailPage'));
const MolecularLab = lazy(() => import('@/pages/MolecularLabPage'));
const PK = lazy(() => import('@/pages/PharmacokineticsPage'));
const PD = lazy(() => import('@/pages/PharmacodynamicsPage'));
const Formulation = lazy(() => import('@/pages/FormulationPage'));
const Chemistry = lazy(() => import('@/pages/ChemistryPage'));
const Calculations = lazy(() => import('@/pages/CalculationsPage'));
const ClinicalPharmacy = lazy(() => import('@/pages/ClinicalPharmacyPage'));
const Hospital = lazy(() => import('@/pages/HospitalPage'));
const Cases = lazy(() => import('@/pages/CasesPage'));
const CaseRun = lazy(() => import('@/pages/CaseRunPage'));
const Interactions = lazy(() => import('@/pages/InteractionsPage'));
const Pharmacovigilance = lazy(() => import('@/pages/PharmacovigilancePage'));
const Toxicology = lazy(() => import('@/pages/ToxicologyPage'));
const Pharmacognosy = lazy(() => import('@/pages/PharmacognosyPage'));
const Industry = lazy(() => import('@/pages/IndustryPage'));
const Library = lazy(() => import('@/pages/LibraryPage'));
const Exams = lazy(() => import('@/pages/ExamsPage'));
const Profile = lazy(() => import('@/pages/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFound = lazy(() => import('@/pages/NotFoundPage'));

function Loading() {
  return (
    <div className="grid min-h-[40vh] place-items-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" aria-hidden />
        Cargando módulo…
      </div>
    </div>
  );
}

export default function App() {
  usePreferencesEffect();
  const ensureInit = usePharmacy((s) => s.ensureInit);
  useEffect(() => {
    // Espera a la rehidratación desde IndexedDB antes de sembrar el inventario inicial.
    const p = usePharmacy.persist;
    if (p.hasHydrated()) ensureInit();
    else return p.onFinishHydration(() => ensureInit());
  }, [ensureInit]);

  return (
    <HashRouter>
      <AppShell>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/universidad" element={<University />} />
            <Route path="/universidad/:id" element={<Lesson />} />
            <Route path="/farmacia" element={<Pharmacy />} />
            <Route path="/atlas" element={<Atlas />} />
            <Route path="/atlas/:id" element={<DrugDetail />} />
            <Route path="/laboratorio-molecular" element={<MolecularLab />} />
            <Route path="/farmacocinetica" element={<PK />} />
            <Route path="/farmacodinamia" element={<PD />} />
            <Route path="/farmacotecnia" element={<Formulation />} />
            <Route path="/quimica" element={<Chemistry />} />
            <Route path="/calculos" element={<Calculations />} />
            <Route path="/farmacia-clinica" element={<ClinicalPharmacy />} />
            <Route path="/hospital" element={<Hospital />} />
            <Route path="/casos" element={<Cases />} />
            <Route path="/casos/:id" element={<CaseRun />} />
            <Route path="/interacciones" element={<Interactions />} />
            <Route path="/farmacovigilancia" element={<Pharmacovigilance />} />
            <Route path="/toxicologia" element={<Toxicology />} />
            <Route path="/farmacognosia" element={<Pharmacognosy />} />
            <Route path="/industria" element={<Industry />} />
            <Route path="/biblioteca" element={<Library />} />
            <Route path="/examenes" element={<Exams />} />
            <Route path="/perfil" element={<Profile />} />
            <Route path="/configuracion" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AppShell>
    </HashRouter>
  );
}
