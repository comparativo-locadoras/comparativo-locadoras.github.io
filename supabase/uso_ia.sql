-- limite diário da conferência por IA: 60 por pessoa e 150 no total
create table public.uso_ia (
  dia date not null, usuario uuid not null references auth.users(id) on delete cascade,
  n int not null default 0, primary key (dia, usuario)
);
alter table public.uso_ia enable row level security;
revoke all on public.uso_ia from public, anon, authenticated;
create function public.contar_uso_ia(u uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare hoje date := (now() at time zone 'America/Sao_Paulo')::date; meu int; total int;
begin
  insert into public.uso_ia (dia, usuario, n) values (hoje, u, 1)
  on conflict (dia, usuario) do update set n = public.uso_ia.n + 1 returning n into meu;
  select sum(n) into total from public.uso_ia where dia = hoje;
  return meu <= 60 and total <= 150;
end $$;
revoke all on function public.contar_uso_ia(uuid) from public, anon, authenticated;
grant execute on function public.contar_uso_ia(uuid) to service_role;
