import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen relative dot-pattern flex flex-col">
      {/* Background Orbits / Accents */}
      <div className="fixed top-[-10%] right-[-5%] w-[40rem] h-[40rem] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[-5%] w-[30rem] h-[30rem] bg-indigo-900/10 rounded-full blur-[100px] pointer-events-none"></div>

      <header className="p-6 md:p-10 flex justify-between items-center relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-blue-500 animate-pulse"></div>
          <span className="font-medium text-slate-400 tracking-wider text-sm uppercase">Blue Dot Technology</span>
        </div>
        <nav className="hidden md:block">
          <ul className="flex space-x-8 text-sm text-slate-500 font-medium uppercase tracking-widest">
            <li className="hover:text-white transition-colors cursor-pointer">Guide</li>
            <li className="hover:text-white transition-colors cursor-pointer">Templates</li>
            <li className="hover:text-white transition-colors cursor-pointer">Resources</li>
          </ul>
        </nav>
      </header>

      <main className="flex-grow flex flex-col items-center px-6 relative z-10 pb-20">
        {children}
      </main>

      <footer className="p-8 text-center text-slate-600 text-xs border-t border-slate-900 mt-auto relative z-10">
        &copy; {new Date().getFullYear()} Blue Dot Technology. Systems Thinking for Humans.
      </footer>
    </div>
  );
};

export default Layout;
