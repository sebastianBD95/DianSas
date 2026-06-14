import { apiFetch } from '../../../shared/lib/api';
import type { Empresa } from '../types/empresa.types';

export function listEmpresas(): Promise<Empresa[]> {
  return apiFetch<Empresa[]>('/empresas');
}
