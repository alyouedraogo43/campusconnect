-- UNB-360 : tables du noyau (authentification, signalements, annonces).
create schema if not exists app;

create table public.campuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 80),
  location text check (char_length(location) <= 200),
  description text check (char_length(description) <= 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.report_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 80),
  description text check (char_length(description) <= 500),
  is_active boolean not null default true
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '' check (char_length(first_name) <= 80),
  last_name text not null default '' check (char_length(last_name) <= 80),
  email text not null,
  phone text check (char_length(phone) <= 30),
  student_number text check (char_length(student_number) <= 40),
  faculty_or_program text check (char_length(faculty_or_program) <= 120),
  study_level text check (study_level in ('L1', 'L2', 'L3', 'M1', 'M2', 'Doctorat')),
  campus_id uuid references public.campuses (id) on delete restrict,
  avatar_url text check (avatar_url is null or starts_with(avatar_url, id::text || '/')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_student_number_key on public.profiles (student_number) where student_number is not null;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin', 'manager')),
  created_at timestamptz not null default now()
);

create sequence public.report_reference_seq;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  user_id uuid not null references public.profiles (id) on delete restrict,
  category_id uuid not null references public.report_categories (id) on delete restrict,
  campus_id uuid not null references public.campuses (id) on delete restrict,
  assigned_to uuid references public.profiles (id) on delete set null,
  title text not null check (char_length(btrim(title)) between 5 and 120),
  description text not null check (char_length(btrim(description)) between 20 and 2000),
  location_details text not null check (char_length(btrim(location_details)) between 3 and 200),
  image_path text check (image_path is null or starts_with(image_path, user_id::text || '/')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'resolved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_user_idx on public.reports (user_id);
create index reports_assigned_idx on public.reports (assigned_to);
create index reports_status_idx on public.reports (status);
create index reports_category_idx on public.reports (category_id);
create index reports_campus_idx on public.reports (campus_id);
create index reports_created_idx on public.reports (created_at desc);
create index reports_image_idx on public.reports (image_path) where image_path is not null;

create table public.report_updates (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  old_status text,
  new_status text not null,
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default clock_timestamp()
);
create index report_updates_report_idx on public.report_updates (report_id, created_at);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  report_id uuid not null references public.reports (id) on delete cascade,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, read_at);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 5 and 150),
  content text not null check (char_length(btrim(content)) between 10 and 5000),
  category text not null check (category in ('administrative', 'news', 'event', 'academic', 'practical', 'opportunity')),
  image_url text,
  author_id uuid references public.profiles (id) on delete set null,
  published_at timestamptz,
  expires_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (expires_at is null or published_at is null or expires_at > published_at)
);
create index announcements_publication_idx on public.announcements (is_published, published_at desc);

-- Données de référence (réelles, nécessaires au fonctionnement).
insert into public.campuses (name) values ('Nasso'), ('Site du 22');
insert into public.report_categories (name) values
  ('Restauration'), ('Transport et mobilité'), ('Infrastructures et équipements'),
  ('Hygiène et assainissement'), ('Bibliothèque et espaces d''étude'),
  ('Services universitaires'), ('Sécurité'), ('Autres difficultés');
