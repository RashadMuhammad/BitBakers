import React from 'react';

const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const ListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>;
const TargetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>;
const PiggyBankIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 20.5c.7-.2 1.3-.6 1.7-1.2C12.6 18.2 13 17.1 13 16V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v11c0 1.1.4 2.2 1.3 3.3.4.6 1 1 1.7 1.2"/><path d="M10 5H3"/><path d="M13 14c4.1 0 6.3-1.4 7.4-3.5.3-.6.4-1.2.4-1.9 0-2.4-1.9-4.6-4.8-4.6H13V5"/><path d="M18.8 9.9c.5-.9.8-1.9 1-2.9"/><path d="M15.5 14H13"/></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;

interface NavbarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const NavItem: React.FC<{
  label: string;
  viewName: string;
  activeView: string;
  onClick: (view: string) => void;
  children: React.ReactNode;
}> = ({ label, viewName, activeView, onClick, children }) => {
  const isActive = activeView === viewName;
  return (
    <button
      onClick={() => onClick(viewName)}
      className={`flex flex-col sm:flex-row items-center gap-2 px-3 py-2 rounded-lg transition-colors duration-200 ${
        isActive ? 'bg-accent text-primary font-semibold' : 'text-text-secondary hover:bg-secondary hover:text-text-primary'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      {children}
      <span className="text-sm sm:text-base">{label}</span>
    </button>
  );
};

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView }) => {
  return (
    <nav className="bg-secondary p-2 rounded-xl shadow-lg mb-8">
      <div className="flex justify-center sm:justify-start items-center gap-1 sm:gap-2">
        <NavItem label="Dashboard" viewName="dashboard" activeView={activeView} onClick={setActiveView}>
          <HomeIcon />
        </NavItem>
        <NavItem label="Transactions" viewName="transactions" activeView={activeView} onClick={setActiveView}>
           <ListIcon />
        </NavItem>
        <NavItem label="Budgets" viewName="budgets" activeView={activeView} onClick={setActiveView}>
           <TargetIcon />
        </NavItem>
        <NavItem label="Planning" viewName="planning" activeView={activeView} onClick={setActiveView}>
           <PiggyBankIcon />
        </NavItem>
        <NavItem label="Settings" viewName="settings" activeView={activeView} onClick={setActiveView}>
           <SettingsIcon />
        </NavItem>
      </div>
    </nav>
  );
};