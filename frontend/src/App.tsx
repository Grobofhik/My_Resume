import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { BackgroundVideo } from './components/BackgroundVideo';
import { Hero } from './components/Hero';
import { Socials } from './components/Socials';
import { Projects } from './components/Projects';
import { AdminPanel } from './components/AdminPanel';

// Выносим главную страницу в отдельный компонент
const HomePage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <BackgroundVideo />
      
      <main className="relative z-10">
        <Hero />
        <Socials />
        <Projects onModalToggle={setIsModalOpen} />
      </main>

      {!isModalOpen && (
        <footer className="relative z-10 py-8 text-center text-slate-500 text-sm bg-slate-950 border-t border-white/5">
          <p>© {new Date().getFullYear()} Scaramouche. Все права защищены.</p>
        </footer>
      )}
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen font-sans text-slate-100 selection:bg-[#2997ff]/30">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
