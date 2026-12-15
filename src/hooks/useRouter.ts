import { useCallback, useEffect, useState } from 'react';
import { LabId } from '../types/course';

export type Route =
  | { page: 'dashboard' }
  | { page: 'chapter'; chapterId: string }
  | { page: 'lesson'; lessonId: string }
  | { page: 'learning-paths' }
  | { page: 'labs'; labId?: LabId }
  | { page: 'exercises' }
  | { page: 'exam-trainer' }
  | { page: 'glossary' };

const VALID_LAB_IDS: LabId[] = [
  'compilation-pipeline',
  'control-flow',
  'memory-layout',
  'pointer-memory',
  'call-stack',
  'format-io',
  'linked-list',
  'cpp-transition',
  'cpp-oop-lifecycle',
];

function parseHash(rawHash: string): Route {
  const cleaned = rawHash.replace(/^#/, '') || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const parts = normalized.split('/').filter(Boolean).map(decodeURIComponent);

  if (parts.length === 0) {
    return { page: 'dashboard' };
  }

  const [head, second] = parts;

  if (head === 'kapitel' && second) {
    return { page: 'chapter', chapterId: second };
  }
  if (head === 'lektion' && second) {
    return { page: 'lesson', lessonId: second };
  }
  if (head === 'lernpfade') {
    return { page: 'learning-paths' };
  }
  if (head === 'labore') {
    if (second && VALID_LAB_IDS.includes(second as LabId)) {
      return { page: 'labs', labId: second as LabId };
    }
    return { page: 'labs' };
  }
  if (head === 'uebungen') {
    return { page: 'exercises' };
  }
  if (head === 'klausur-trainer') {
    return { page: 'exam-trainer' };
  }
  if (head === 'glossar') {
    return { page: 'glossary' };
  }

  return { page: 'dashboard' };
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(() =>
    typeof window !== 'undefined' ? parseHash(window.location.hash) : { page: 'dashboard' }
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const targetHash = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
    if (window.location.hash === targetHash) {
      setRoute(parseHash(targetHash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = targetHash;
  }, []);

  return { route, navigate };
}
