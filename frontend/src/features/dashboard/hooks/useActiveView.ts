import { useLocation } from 'react-router-dom';

/** Derives the active sidebar/topbar view id (e.g. "facturas") from the current /app/* route. */
export function useActiveView(): string {
  const { pathname } = useLocation();
  const segment = pathname.replace(/^\/app\/?/, '');
  return segment === '' ? 'resumen' : segment.split('/')[0];
}
