-- Permite vídeos hospedados no Google Drive (player /preview), além de YouTube, Vimeo, Panda e Bunny.
-- Só amplia a lista de valores aceitos: nenhum dado existente muda.
alter table public.lessons drop constraint if exists lessons_video_provider_check;
alter table public.lessons
  add constraint lessons_video_provider_check
  check (video_provider in ('youtube', 'vimeo', 'panda', 'bunny', 'drive'));

alter table public.live_sessions drop constraint if exists live_sessions_recording_provider_check;
alter table public.live_sessions
  add constraint live_sessions_recording_provider_check
  check (recording_provider in ('youtube', 'vimeo', 'panda', 'bunny', 'drive'));
