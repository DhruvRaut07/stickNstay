-- StickNstay Personalization: sizes and size-based prices.
-- Run once in the Supabase SQL editor, after schema.sql, auth.sql and shop.sql. Safe to run twice.
--
-- What it does
--   1. Adds size columns to orders (the size label and the width and height in inches).
--   2. Adds one price per size to the settings table. 5x7 keeps using price_custom.
--      The other sizes start proportional to area (rounded to the nearest 5 rupees). Edit them freely.
--   3. Adds a new place_order(...) that takes a width and height and charges THAT size's price.
--      The old 8-argument place_order is left in place; the app uses the new one when it exists.
--
-- Sizes sold: 5x7 (also 7x5), 5x8 (8x5), 5x10 (10x5) and 10x10. Orientation never changes the price.

alter table public.orders
  add column if not exists size_label text,
  add column if not exists width_in numeric(4,1),
  add column if not exists height_in numeric(4,1);

-- Starting prices from the current 5x7 price: area / 35, rounded to the nearest 5 rupees.
insert into public.settings (key, value)
select s.k, greatest(5, round(c.value * s.area / 35.0 / 5.0)::int * 5)
from (values ('price_custom_5x8', 40), ('price_custom_5x10', 50), ('price_custom_10x10', 100)) as s(k, area)
cross join (select value from public.settings where key = 'price_custom') as c
on conflict (key) do nothing;

create or replace function public.place_order(
  p_bsp text, p_name text, p_mobile text, p_email text,
  p_variant text, p_qty int, p_note text, p_image_path text,
  p_width numeric, p_height numeric
) returns table (o_code text, o_total int, o_error text, o_remaining int)
language plpgsql security definer set search_path = public as $$
declare
  v_limit int;
  v_price int;
  v_used int;
  v_code text;
  v_key text;
  v_label text;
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
    -- Whole inches only, and the size must have a price row.
    if p_width is null or p_height is null or p_width <> trunc(p_width) or p_height <> trunc(p_height) then
      return query select null::text, null::int, 'BAD_SIZE'::text, null::int;
      return;
    end if;
    v_key := least(p_width, p_height)::int::text || 'x' || greatest(p_width, p_height)::int::text;
    if v_key = '5x7' then
      select value into v_price from settings where key = 'price_custom';
    else
      select value into v_price from settings where key = 'price_custom_' || v_key;
    end if;
    if v_price is null then
      return query select null::text, null::int, 'BAD_SIZE'::text, null::int;
      return;
    end if;
    v_label := p_width::int::text || ' x ' || p_height::int::text || ' in';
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
                          size_label, width_in, height_in)
      values (v_code, p_bsp, p_name, p_mobile, p_email, p_variant, p_qty,
              v_price, v_price * p_qty, p_image_path, p_note,
              v_label, case when p_variant = 'custom' then p_width end, case when p_variant = 'custom' then p_height end);
      exit;
    exception when unique_violation then
      null; -- code collision: loop and draw a new one
    end;
  end loop;

  return query select v_code, v_price * p_qty, null::text, greatest(v_limit - v_used - p_qty, 0);
end $$;

revoke all on function public.place_order(text, text, text, text, text, int, text, text, numeric, numeric)
  from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, int, text, text, numeric, numeric)
  to service_role;
