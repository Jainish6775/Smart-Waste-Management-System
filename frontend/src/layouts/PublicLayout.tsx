import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
