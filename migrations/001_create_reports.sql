create table if not exists reports (
  id uuid primary key,
  hive_serial text not null default '',
  test_date text not null default '',
  location text not null default '',
  engineer text not null default '',
  saved_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists reports_updated_at_idx on reports (updated_at desc);
create index if not exists reports_hive_serial_idx on reports (hive_serial);
