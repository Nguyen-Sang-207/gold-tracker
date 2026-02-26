import { MainDashboard } from './components/Dashboard';

export default function Home() {
  return (
    <div className="min-h-screen p-6 pb-20 sm:p-12 bg-[#0f1115] text-[#f3f4f6]">
      <main className="max-w-7xl mx-auto space-y-8">
        <MainDashboard />
      </main>
    </div>
  );
}
