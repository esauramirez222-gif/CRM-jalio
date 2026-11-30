-- Productos editables desde la app (antes eran una lista fija con CHECK).

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique check (char_length(trim(nombre)) between 1 and 60),
  orden int not null default 0,
  created_at timestamptz not null default now()
);

-- Sin duplicados aunque cambien mayúsculas ("chatbot" = "Chatbot").
create unique index productos_nombre_ci_idx on public.productos (lower(nombre));

insert into public.productos (nombre, orden) values
  ('Landing page',          1),
  ('Sitio para tu negocio', 2),
  ('Catálogo en línea',     3),
  ('Sitio empresarial',     4),
  ('Tienda en línea',       5),
  ('Paquetes',              6),
  ('Chatbot',               7),
  ('E-commerce',            8),
  ('Digital Marketing',     9);

-- El cliente guarda el nombre del producto; la llave foránea verifica que exista,
-- lo actualiza sola si se renombra y no deja borrar un producto en uso.
alter table public.clientes drop constraint clientes_producto_check;
alter table public.clientes
  add constraint clientes_producto_fkey foreign key (producto)
  references public.productos (nombre) on update cascade on delete restrict;

-- Seguridad: igual que estados y clientes.
revoke all on public.productos from anon;
grant select, insert, update, delete on public.productos to authenticated;
alter table public.productos enable row level security;
create policy "autenticados gestionan productos" on public.productos
  for all to authenticated using (true) with check (true);
