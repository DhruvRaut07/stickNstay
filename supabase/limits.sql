-- StickNstay daily limit: 210 per student per day, and room for big orders.
-- Run once in the Supabase SQL editor. Safe to run twice.
--
-- The limit itself is the `daily_limit` row in the settings table. After this runs you can change it any time
-- from the site (Admin > Settings). The order functions already read that row, so nothing else changes there.
--
-- Why this file exists: two old table checks cap a single order at 50 magnets and one design in a cart at 5.
-- With a 210 limit those would refuse perfectly valid orders, so they are replaced with a ceiling of 1000.

-- Drop every check on orders/order_items that mentions qty (their names can differ from project to project).
do $$
declare r record;
begin
  for r in
    select c.conname, c.conrelid::regclass as tbl
    from pg_constraint c
    where c.contype = 'c'
      and c.conrelid in ('public.orders'::regclass, 'public.order_items'::regclass)
      and pg_get_constraintdef(c.oid) ilike '%qty%'
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.conname);
  end loop;
end $$;

alter table public.orders add constraint orders_qty_check check (qty between 1 and 1000);
alter table public.order_items add constraint order_items_qty_check check (qty between 1 and 1000);

-- The new limit. Edit it later in Admin > Settings instead of here.
insert into public.settings (key, value) values ('daily_limit', 210)
on conflict (key) do update set value = excluded.value;
