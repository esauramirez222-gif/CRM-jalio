-- Keep-alive con ESCRITURA real: en 2026 Supabase dejó de contar de forma confiable
-- las consultas de sólo lectura (como ping) como actividad, y el proyecto se pausó
-- aunque el ping corría cada 3 días. La tarea de GitHub llama a latido() a diario.

create table public.latidos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now()
);

-- Nadie accede a la tabla directamente (RLS sin políticas); sólo la función.
alter table public.latidos enable row level security;
revoke all on public.latidos from anon, authenticated;

-- Inserta un latido, borra los de más de 30 días y devuelve cuántos quedan.
create function public.latido()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  total int;
begin
  insert into public.latidos default values;
  delete from public.latidos where creado < now() - interval '30 days';
  select count(*) into total from public.latidos;
  return total;
end;
$$;

revoke execute on function public.latido() from public;
grant execute on function public.latido() to anon, authenticated;
