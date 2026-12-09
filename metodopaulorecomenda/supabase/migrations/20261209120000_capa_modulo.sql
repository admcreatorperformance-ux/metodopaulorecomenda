-- Capa do card do módulo (imagem 16:9). Só acrescenta uma coluna opcional: nenhum dado existente muda.
alter table public.modules add column if not exists cover_url text;
alter table public.modules drop constraint if exists modules_cover_url_check;
alter table public.modules
  add constraint modules_cover_url_check check (cover_url is null or cover_url ~ '^(https://|/).+');
