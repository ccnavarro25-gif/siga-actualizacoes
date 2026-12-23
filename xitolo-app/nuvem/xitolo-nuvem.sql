-- XITOLO APP — base de dados na nuvem (Supabase / PostgreSQL)
-- Correr uma vez no Supabase: SQL Editor › New query › colar tudo › Run.
create extension if not exists pgcrypto;

create table if not exists xitolo_lojas(
  id text primary key,
  nome text,
  senha_hash text not null,
  dados jsonb not null default '{}'::jsonb,
  versao bigint not null default 0,
  aparelhos jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now(),
  criado timestamptz not null default now());
create table if not exists xitolo_fotos(
  loja text not null references xitolo_lojas(id) on delete cascade,
  hash text not null, dados text not null, primary key(loja,hash));
create table if not exists xitolo_copias(
  loja text not null references xitolo_lojas(id) on delete cascade,
  dia date not null, dados jsonb not null, primary key(loja,dia));

-- ninguém lê as tabelas directamente: só pelas funções abaixo, com a senha da loja
alter table xitolo_lojas enable row level security;
alter table xitolo_fotos enable row level security;
alter table xitolo_copias enable row level security;

create or replace function xitolo_ok(p_loja text,p_senha text) returns boolean
language sql security definer set search_path=public,extensions as $$
  select exists(select 1 from xitolo_lojas where id=p_loja and senha_hash=crypt(p_senha,senha_hash)) $$;

create or replace function xitolo_criar(p_loja text,p_senha text,p_nome text) returns integer
language plpgsql security definer set search_path=public,extensions as $$
begin
  if length(coalesce(p_senha,''))<6 then return -3; end if;
  if exists(select 1 from xitolo_lojas where id=p_loja) then return -2; end if;
  insert into xitolo_lojas(id,nome,senha_hash) values(p_loja,p_nome,crypt(p_senha,gen_salt('bf')));
  return 0;
end $$;

create or replace function xitolo_versao(p_loja text,p_senha text) returns bigint
language plpgsql security definer set search_path=public,extensions as $$
declare v bigint;
begin
  if not xitolo_ok(p_loja,p_senha) then return -1; end if;
  select versao into v from xitolo_lojas where id=p_loja; return v;
end $$;

create or replace function xitolo_ler(p_loja text,p_senha text) returns jsonb
language plpgsql security definer set search_path=public,extensions as $$
declare r jsonb;
begin
  if not xitolo_ok(p_loja,p_senha) then return jsonb_build_object('erro','senha'); end if;
  select jsonb_build_object('versao',versao,'dados',dados,'atualizado',atualizado) into r from xitolo_lojas where id=p_loja; return r;
end $$;

create or replace function xitolo_gravar(p_loja text,p_senha text,p_dados jsonb,p_versao bigint,p_aparelho text) returns bigint
language plpgsql security definer set search_path=public,extensions as $$
declare v bigint;
begin
  if not xitolo_ok(p_loja,p_senha) then return -1; end if;
  update xitolo_lojas set dados=p_dados,versao=versao+1,atualizado=now(),
    aparelhos=aparelhos||jsonb_build_object(coalesce(p_aparelho,'?'),now())
    where id=p_loja and versao=p_versao returning versao into v;
  if v is null then return -2; end if;
  insert into xitolo_copias(loja,dia,dados) values(p_loja,current_date,p_dados)
    on conflict(loja,dia) do update set dados=excluded.dados;
  delete from xitolo_copias where loja=p_loja and dia<current_date-30;
  return v;
end $$;

create or replace function xitolo_fotos_tem(p_loja text,p_senha text,p_hashes text[]) returns text[]
language plpgsql security definer set search_path=public,extensions as $$
begin
  if not xitolo_ok(p_loja,p_senha) then return array[]::text[]; end if;
  return array(select hash from xitolo_fotos where loja=p_loja and hash=any(p_hashes));
end $$;

create or replace function xitolo_foto_por(p_loja text,p_senha text,p_hash text,p_dados text) returns boolean
language plpgsql security definer set search_path=public,extensions as $$
begin
  if not xitolo_ok(p_loja,p_senha) then return false; end if;
  insert into xitolo_fotos(loja,hash,dados) values(p_loja,p_hash,p_dados) on conflict do nothing; return true;
end $$;

create or replace function xitolo_foto(p_loja text,p_senha text,p_hash text) returns text
language plpgsql security definer set search_path=public,extensions as $$
declare d text;
begin
  if not xitolo_ok(p_loja,p_senha) then return null; end if;
  select dados into d from xitolo_fotos where loja=p_loja and hash=p_hash; return d;
end $$;

create or replace function xitolo_copias_lista(p_loja text,p_senha text) returns jsonb
language plpgsql security definer set search_path=public,extensions as $$
begin
  if not xitolo_ok(p_loja,p_senha) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(dia order by dia desc) from xitolo_copias where loja=p_loja),'[]'::jsonb);
end $$;

create or replace function xitolo_copia(p_loja text,p_senha text,p_dia date) returns jsonb
language plpgsql security definer set search_path=public,extensions as $$
begin
  if not xitolo_ok(p_loja,p_senha) then return null; end if;
  return (select dados from xitolo_copias where loja=p_loja and dia=p_dia);
end $$;

revoke all on function xitolo_ok(text,text) from public, anon;
grant execute on function xitolo_criar(text,text,text), xitolo_versao(text,text), xitolo_ler(text,text),
  xitolo_gravar(text,text,jsonb,bigint,text), xitolo_fotos_tem(text,text,text[]), xitolo_foto_por(text,text,text,text),
  xitolo_foto(text,text,text), xitolo_copias_lista(text,text), xitolo_copia(text,text,date) to anon;
