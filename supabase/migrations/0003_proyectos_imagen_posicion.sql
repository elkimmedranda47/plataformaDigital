alter table public.proyectos
  add column if not exists imagen_posicion text not null default '50% 50%';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'proyectos_imagen_posicion_formato'
      and conrelid = 'public.proyectos'::regclass
  ) then
    alter table public.proyectos
      add constraint proyectos_imagen_posicion_formato
      check (imagen_posicion ~ '^((100)|([1-9]?[0-9]))% ((100)|([1-9]?[0-9]))%$');
  end if;
end $$;
