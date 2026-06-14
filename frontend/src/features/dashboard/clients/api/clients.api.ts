import { apiFetch } from '../../../../shared/lib/api';
import type { Cliente, CreateClienteInput } from '../types/client.types';

export function listClientes(empresaId: string): Promise<Cliente[]> {
  return apiFetch<Cliente[]>(`/clientes?empresa_id=${empresaId}`);
}

export function createCliente(input: CreateClienteInput): Promise<Cliente> {
  return apiFetch<Cliente>('/clientes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
