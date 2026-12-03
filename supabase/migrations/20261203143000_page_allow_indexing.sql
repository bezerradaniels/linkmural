-- Linkmural · Controle explícito de indexação de páginas de usuários (SEO)
-- Por padrão (opt-in), bios de usuários ficam fora do sitemap e recebem noindex
-- até que o dono autorize aparecer em buscadores e tenha perfil completo.

alter table public.pages
  add column if not exists allow_indexing boolean not null default false;

grant update (allow_indexing) on public.pages to authenticated;

create index if not exists pages_sitemap_idx
  on public.pages (updated_at desc)
  where published = true and blocked_at is null and allow_indexing = true;
