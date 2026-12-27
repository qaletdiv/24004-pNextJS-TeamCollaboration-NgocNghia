'use client';
import { useState } from 'react';
import { useLive } from './api';
export function useWs() {
  const [list] = useLive('/workspaces'), [sel, setSel] = useState('');
  const ws = list?.some(w => String(w.id) === sel) ? sel : String(list?.[0]?.id || '');
  const picker = <select value={ws} onChange={e => setSel(e.target.value)}>{list?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>;
  return [ws, picker, list?.find(w => String(w.id) === ws)];
}