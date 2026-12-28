-- StickNstay Personalization sizes in centimetres.
-- Run once in the Supabase SQL editor, after schema.sql, auth.sql, shop.sql and personalization.sql. Safe to run twice.
--
-- Sizes sold (cm, as written width x height): 10x7, 6x8.5, 18x4.5 and the film-strip magnet.
-- Prices live in the settings table: price_custom (10x7), price_custom_6x8.5, price_custom_18x4.5, price_custom_film-strip.
--
-- What it does
--   1. Replaces orders.width_in / height_in (inches) with width_cm / height_cm.
--   2. Replaces the inch-based place_order(...) with one that takes the size key, its label and the size in cm,
--      and charges THAT size's price. The 8-argument original is left in place for ready-made orders.

alter table public.orders
  add column if not exists size_label text,
  add column if not exists width_cm numeric(5,1),
  add column if not exists height_cm numeric(5,1);

alter table public.orders
  drop column if exists width_in,
  drop column if exists height_in;

drop function if exists public.place_order(text, text, text, text, text, int, text, text, numeric, numeric);

create or replace function public.place_order(
  p_bsp text, p_name text, p_mobile text, p_email text,
  p_variant text, p_qty int, p_note text, p_image_path text,
  p_size text, p_size_label text, p_width numeric, p_height numeric
) returns table (o_code text, o_total int, o_error text, o_remaining int)
language plpgsql security definer set search_path = public as $$
declare
  v_limit int;
  v_price int;
  v_used int;
  v_code text;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not exists (select 1 from bsp_allowlist where bsp = p_bsp and active) then
    return query select null::text, null::int, 'BSP_NOT_FOUND'::text, null::int;
    return;
  end if;

  perform pg_advisory_xact_lock(hashtext(p_bsp));

  select value into v_limit from settings where key = 'daily_limit';
  select coalesce(sum(qty), 0) into v_used from orders
   where bsp = p_bsp and status <> 'cancelled'
     and (created_at at time zone 'Asia/Kolkata')::date = v_today;

  if v_used + p_qty > v_limit then
    return query select null::text, null::int, 'LIMIT_REACHED'::text, greatest(v_limit - v_used, 0);
    return;
  end if;

  if p_variant = 'custom' then
    -- The size must be one we price: a settings row has to exist for it.
    if p_size is null or p_size_label is null or p_width is null or p_height is null then
      return query select null::text, null::int, 'BAD_SIZE'::text, null::int;
      return;
    end if;
    if p_size = '10x7' then
      select value into v_price from settings where key = 'price_custom';
    else
      select value into v_price from settings where key = 'price_custom_' || p_size;
    end if;
    if v_price is null then
      return query select null::text, null::int, 'BAD_SIZE'::text, null::int;
      return;
    end if;
  else
    select value into v_price from settings where key = 'price_' || p_variant;
    if v_price is null then
      return query select null::text, null::int, 'BAD_VARIANT'::text, null::int;
      return;
    end if;
  end if;

  loop
    v_code := 'SNS-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    begin
      insert into orders (code, bsp, name, mobile, email, variant, qty, unit_price, total, image_path, note,
                          size_label, width_cm, height_cm)
      values (v_code, p_bsp, p_name, p_mobile, p_email, p_variant, p_qty,
              v_price, v_price * p_qty, p_image_path, p_note,
              case when p_variant = 'custom' then p_size_label end,
              case when p_variant = 'custom' then p_width end,
              case when p_variant = 'custom' then p_height end);
      exit;
    exception when unique_violation then
      null; -- code collision: loop and draw a new one
    end;
  end loop;

  return query select v_code, v_price * p_qty, null::text, greatest(v_limit - v_used - p_qty, 0);
end $$;

revoke all on function public.place_order(text, text, text, text, text, int, text, text, text, text, numeric, numeric)
  from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, int, text, text, text, text, numeric, numeric)
  to service_role;

notify pgrst, 'reload schema';
