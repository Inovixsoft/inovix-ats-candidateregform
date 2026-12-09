import { ThemeToggle } from './ThemeToggle';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="brand" role="img" aria-label="INOVIX SOFTWARE LABS">
        <span className="brand-wordmark">INOVIX</span>
        <span className="brand-descriptor">SOFTWARE LABS</span>
        <span className="brand-tagline">Engineering Intelligence. Securing the Future.</span>
      </div>
      <div className="header-titles">
        <div className="app-title">{title}</div>
        {subtitle && <div className="app-subtitle">{subtitle}</div>}
      </div>
      <ThemeToggle />
    </header>
  );
}
