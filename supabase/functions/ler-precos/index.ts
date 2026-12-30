import { createClient } from 'npm:@supabase/supabase-js@2';
import { conferir, FORMATO, SISTEMA } from './leitura.js';

const SITE = 'https://comparativo-locadoras.github.io';
const cors = {
  'Access-Control-Allow-Origin': SITE,
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};
const responde = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responde(405, { erro: 'metodo' });
  try {
    // quem está pedindo: precisa de sessão válida e permissão para editar preços
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return responde(401, { erro: 'sem_sessao' });
    const banco = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { data: { user } } = await banco.auth.getUser(token);
    if (!user) return responde(401, { erro: 'sem_sessao' });
    const { data: perfil } = await banco.from('perfis').select('status,papel').eq('id', user.id).maybeSingle();
    if (perfil?.status !== 'aprovado' || !['editor', 'admin'].includes(perfil.papel)) return responde(403, { erro: 'sem_permissao' });

    const chave = Deno.env.get('ANTHROPIC_API_KEY');
    if (!chave) return responde(503, { erro: 'sem_chave' });

    const { texto } = await req.json().catch(() => ({}));
    if (typeof texto !== 'string' || texto.length < 40 || texto.length > 40000) return responde(400, { erro: 'texto' });
    const { data: liberado, error } = await banco.rpc('contar_uso_ia', { u: user.id });
    if (error) throw error;
    if (!liberado) return responde(429, { erro: 'limite_diario' });

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-haiku-5-5', max_tokens: 12000, system: SISTEMA,
        messages: [{ role: 'user', content: `<pagina>\n${texto.replace(/<\/?pagina>/gi, '')}\n</pagina>` }],
        output_config: { effort: 'low', format: FORMATO },
      }),
      signal: AbortSignal.timeout(60000),
    });
    if (!r.ok) {
      console.error('IA respondeu', r.status, (await r.text()).slice(0, 300));
      return responde(502, { erro: r.status === 401 || r.status === 403 ? 'chave_invalida' : 'ia' });
    }
    const m = await r.json();
    if (m.stop_reason !== 'end_turn') { console.error('parada', m.stop_reason); return responde(502, { erro: 'ia' }); }
    const saida = m.content.filter((b: { type: string }) => b.type === 'text').at(-1)?.text;
    return responde(200, conferir(JSON.parse(saida), texto));
  } catch (e) {
    console.error('falha', e instanceof Error ? e.message : 'desconhecida');
    return responde(502, { erro: 'ia' });
  }
});
