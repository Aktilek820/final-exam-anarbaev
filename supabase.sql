create table public.bookings (
  id bigint generated always as identity primary key,
  guest text not null check (length(trim(guest)) > 0),
  room int not null check (room between 1 and 5),
  check_in date not null,
  nights int not null check (nights >= 1),
  guests int not null check (guests >= 1),
  created_at timestamptz not null default now(),
  unique (room, check_in)
);
alter table public.bookings enable row level security;
grant select, insert on public.bookings to anon;
create policy "anon read" on public.bookings for select to anon using (true);
create policy "anon add" on public.bookings for insert to anon with check (true);
