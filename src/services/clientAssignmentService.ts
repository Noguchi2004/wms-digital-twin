export type BlockClientsMap = Record<string, string>;

const STORAGE_KEY = 'clrc_block_clients_v1';

// Fallback em memória caso o navegador bloqueie localStorage (ex.: aba privada restrita / iframe)
let memoryFallback: BlockClientsMap = {};

/**
 * Lê o dicionário de clientes atribuídos aos blocos/módulos.
 * Assinatura assíncrona preparada para futura substituição por Supabase / TOTVS Protheus
 * sem necessidade de alterar componentes visuais ou a cena 3D.
 */
export async function getBlockClients(): Promise<BlockClientsMap> {
  if (typeof window === 'undefined') {
    return { ...memoryFallback };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...memoryFallback };

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...memoryFallback };
    }

    const sanitized: BlockClientsMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'string' && value.trim().length > 0) {
        sanitized[key] = value.trim();
      }
    }
    memoryFallback = sanitized;
    return { ...sanitized };
  } catch (error) {
    console.error('[clientAssignmentService] Falha ao ler localStorage:', error);
    return { ...memoryFallback };
  }
}

/**
 * Salva ou remove o nome do cliente para um bloco/módulo específico (`blockId`).
 * - Se `clientName` estiver vazio após trim, remove a atribuição (retorna ao estado livre).
 * - Retorna o mapa atualizado após a persistência.
 */
export async function saveBlockClient(
  blockId: string,
  clientName: string
): Promise<BlockClientsMap> {
  const current = await getBlockClients();
  const next: BlockClientsMap = { ...current };
  const normalized = clientName.trim();

  if (normalized.length === 0) {
    delete next[blockId];
  } else {
    next[blockId] = normalized;
  }

  memoryFallback = next;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error('[clientAssignmentService] Falha ao gravar localStorage:', error);
    }
  }

  return { ...next };
}

/**
 * Gera e dispara o download do arquivo de backup JSON (`clrc-clientes-blocos.json`)
 * com o mapeamento atual de clientes por bloco/módulo.
 */
export function downloadBlockClientsBackup(clients: BlockClientsMap): void {
  if (typeof window === 'undefined') return;

  const payload = {
    projeto: 'C.L.R.C. - WMS Digital Twin',
    storageKey: STORAGE_KEY,
    exportadoEm: new Date().toISOString(),
    totalAtribuidos: Object.keys(clients).length,
    clientes: clients,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'clrc-clientes-blocos.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

