import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  ClipboardList,
  Compass,
  FlaskConical,
  GraduationCap,
  Home,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { allLessons, chapters, getChapterById, getLessonById, learningPaths } from '../data';
import { getLabMeta, LAB_METADATA } from '../labs';
import { Route } from '../hooks/useRouter';
import { Theme } from '../hooks/useTheme';

interface LayoutProps {
  route: Route;
  onNavigate: (path: string) => void;
  completedLessons: string[];
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  completedLessons,
  theme,
  onToggleTheme,
  onOpenSearch,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route]);

  const totalLessons = allLessons.length;
  const doneCount = completedLessons.length;
  const pct = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;

  const navigateAndClose = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const getBreadcrumb = () => {
    switch (route.page) {
      case 'dashboard':
        return 'Übersicht · Prog3 (C & C++)';
      case 'chapter': {
        const ch = getChapterById(route.chapterId);
        return ch ? `Kapitel ${ch.number} · ${ch.shortTitle}` : 'Kapitel';
      }
      case 'lesson': {
        const les = getLessonById(route.lessonId);
        return les ? `${les.number} · ${les.title}` : 'Lektion';
      }
      case 'learning-paths':
        return 'Lernpfade · Themenübergreifend';
      case 'labs': {
        const lab = route.labId ? getLabMeta(route.labId) : undefined;
        return lab ? `Labor · ${lab.title}` : 'Interaktive Labore';
      }
      case 'exercises':
        return 'Übungsaufgaben & Bug-Hunt';
      case 'exam-trainer':
        return 'Klausur-Trainer & Leitner-Karten';
      case 'glossary':
        return 'Glossar & Spickzettel';
    }
  };

  const activeChapterId =
    route.page === 'chapter'
      ? route.chapterId
      : route.page === 'lesson'
      ? getLessonById(route.lessonId)?.chapterId
      : undefined;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop${mobileMenuOpen ? ' open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside className={`sidebar${mobileMenuOpen ? ' open' : ''}`} aria-label="Hauptnavigation">
        <div className="sidebar-header">
          <button type="button" className="brand-link" onClick={() => navigateAndClose('/')}>
            <span className="brand-badge">C/++</span>
            <span className="brand-title">
              <strong>Prog3 Plattform</strong>
              <span>Systemnahe Programmierung</span>
            </span>
          </button>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Menü schließen"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="sidebar-section-label">Arbeitsbereiche</div>
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item${route.page === 'dashboard' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/')}
            >
              <Home size={16} />
              <span>Übersicht</span>
            </button>
            <button
              type="button"
              className={`nav-item${route.page === 'learning-paths' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/lernpfade')}
            >
              <Compass size={16} />
              <span>Lernpfade</span>
              <span className="nav-item-meta">{learningPaths.length}</span>
            </button>
            <button
              type="button"
              className={`nav-item${route.page === 'labs' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/labore')}
            >
              <FlaskConical size={16} />
              <span>Interaktive Labore</span>
              <span className="nav-item-meta">{LAB_METADATA.length}</span>
            </button>
            <button
              type="button"
              className={`nav-item${route.page === 'exercises' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/uebungen')}
            >
              <ClipboardList size={16} />
              <span>Übungsaufgaben</span>
            </button>
            <button
              type="button"
              className={`nav-item${route.page === 'exam-trainer' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/klausur-trainer')}
            >
              <GraduationCap size={16} />
              <span>Klausur-Trainer</span>
            </button>
            <button
              type="button"
              className={`nav-item${route.page === 'glossary' ? ' active' : ''}`}
              onClick={() => navigateAndClose('/glossar')}
            >
              <BookMarked size={16} />
              <span>Glossar &amp; Spickzettel</span>
            </button>
          </nav>

          <div className="sidebar-section-label">Kapitel (1–{chapters.length})</div>
          <nav className="sidebar-nav">
            {chapters.map((ch) => {
              const chDone = ch.lessons.filter((l) => completedLessons.includes(l.id)).length;
              const isActive = activeChapterId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`nav-item${isActive ? ' active' : ''}`}
                  onClick={() => navigateAndClose(`/kapitel/${ch.id}`)}
                >
                  <span className="chapter-dot" style={{ backgroundColor: ch.accentColor }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ch.number}. {ch.shortTitle}
                  </span>
                  <span className="nav-item-meta">
                    {chDone}/{ch.lessons.length}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-progress-row">
            <span>Gesamtfortschritt</span>
            <strong style={{ fontFamily: 'var(--font-mono)' }}>
              {doneCount}/{totalLessons} ({pct}%)
            </strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Menü öffnen"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-breadcrumb">{getBreadcrumb()}</div>
          </div>

          <div className="topbar-actions">
            <button type="button" className="search-trigger" onClick={onOpenSearch}>
              <Search size={15} />
              <span>Suchen…</span>
              <span className="search-trigger-shortcut">
                <kbd>⌘K</kbd>
              </span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Dark Mode aktivieren' : 'Light Mode aktivieren'}
              title={theme === 'light' ? 'Dark Mode aktivieren' : 'Light Mode aktivieren'}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};
