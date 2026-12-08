
create type public.app_role as enum ('admin','buyer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  company_name text not null default '',
  business_type text not null default '',
  country text not null default '',
  whatsapp text not null default '',
  website text not null default '',
  address text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

create policy "Users read own profile" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Users insert own profile" on public.profiles for insert to authenticated
  with check (id = auth.uid());
create policy "Users update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create table public.admin_emails (email text primary key);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;
insert into public.admin_emails (email) values ('lachithavanikam@gmail.com');

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, company_name, country, whatsapp)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'company_name', ''),
    coalesce(new.raw_user_meta_data->>'country', ''),
    coalesce(new.raw_user_meta_data->>'whatsapp', '')
  ) on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'buyer') on conflict do nothing;
  if exists (select 1 from public.admin_emails a where lower(a.email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('dry-fruits','nuts','dairy-products','saffron-stigma')),
  slug text not null unique,
  name text not null,
  description text not null default '',
  origin text not null default '',
  varieties text[] not null default '{}',
  grades text[] not null default '{}',
  specifications jsonb not null default '[]'::jsonb,
  packaging text[] not null default '{}',
  moq text not null default '',
  bulk_options text not null default '',
  documentation text[] not null default '{}',
  image_url text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category, sort_order);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anyone reads active products" on public.products for select to anon, authenticated using (is_active);
create policy "Admins manage products" on public.products for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.market_locations (
  id uuid primary key default gen_random_uuid(),
  country text not null,
  city text not null default '',
  kind text not null check (kind in ('sourcing','destination')),
  status text not null default 'potential' check (status in ('active','potential')),
  note text not null default '',
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.market_locations to anon;
grant select, insert, update, delete on public.market_locations to authenticated;
grant all on public.market_locations to service_role;
alter table public.market_locations enable row level security;
create policy "Anyone reads visible markets" on public.market_locations for select to anon, authenticated using (is_visible);
create policy "Admins manage markets" on public.market_locations for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create sequence public.enquiry_ref_seq start 1001;
grant usage, select on sequence public.enquiry_ref_seq to authenticated, service_role;

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default ('LG-' || to_char(now(), 'YYMM') || '-' || lpad(nextval('public.enquiry_ref_seq')::text, 5, '0')),
  user_id uuid,
  type text not null default 'rfq' check (type in ('rfq','sample','general','partnership')),
  full_name text not null check (char_length(full_name) between 1 and 120),
  company_name text not null default '' check (char_length(company_name) <= 160),
  email text not null check (char_length(email) between 3 and 255),
  country text not null default '' check (char_length(country) <= 80),
  whatsapp text not null default '' check (char_length(whatsapp) <= 40),
  product_category text not null default '' check (char_length(product_category) <= 80),
  product_name text not null default '' check (char_length(product_name) <= 160),
  quantity text not null default '' check (char_length(quantity) <= 60),
  unit text not null default '' check (char_length(unit) <= 40),
  grade text not null default '' check (char_length(grade) <= 120),
  packaging text not null default '' check (char_length(packaging) <= 200),
  destination_country text not null default '' check (char_length(destination_country) <= 80),
  target_price text not null default '' check (char_length(target_price) <= 80),
  requirements text not null default '' check (char_length(requirements) <= 4000),
  status text not null default 'new' check (status in ('new','in_review','quoted','accepted','declined','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_user_idx on public.enquiries (user_id);
create index enquiries_email_idx on public.enquiries (lower(email));
create index enquiries_created_idx on public.enquiries (created_at desc);
grant select, insert, update on public.enquiries to authenticated;
grant all on public.enquiries to service_role;
alter table public.enquiries enable row level security;
create policy "Buyers read own enquiries" on public.enquiries for select to authenticated
  using (user_id = auth.uid() or lower(email) = lower(auth.jwt() ->> 'email') or public.has_role(auth.uid(), 'admin'));
create policy "Buyers create own enquiries" on public.enquiries for insert to authenticated
  with check (user_id = auth.uid() and status = 'new');
create policy "Admins update enquiries" on public.enquiries for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  product text not null default '',
  quantity text not null default '',
  unit_price numeric(14,2) not null check (unit_price >= 0),
  currency text not null default 'USD',
  price_unit text not null default 'MT',
  incoterm text not null default '',
  payment_terms text not null default '',
  valid_until date,
  notes text not null default '' check (char_length(notes) <= 4000),
  status text not null default 'sent' check (status in ('sent','accepted','declined')),
  responded_at timestamptz,
  created_at timestamptz not null default now()
);
create index quotations_enquiry_idx on public.quotations (enquiry_id);
grant select, insert, delete on public.quotations to authenticated;
grant update (status, responded_at) on public.quotations to authenticated;
grant all on public.quotations to service_role;
alter table public.quotations enable row level security;
create policy "Read quotations of visible enquiries" on public.quotations for select to authenticated
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id));
create policy "Admins create quotations" on public.quotations for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete quotations" on public.quotations for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));
create policy "Buyers respond to open quotations" on public.quotations for update to authenticated
  using (status = 'sent' and exists (select 1 from public.enquiries e where e.id = enquiry_id))
  with check (status in ('accepted','declined'));

create or replace function public.sync_enquiry_status_from_quotation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.enquiries set status = 'quoted', updated_at = now() where id = new.enquiry_id;
  elsif new.status is distinct from old.status and new.status in ('accepted','declined') then
    update public.enquiries set status = new.status, updated_at = now() where id = new.enquiry_id;
  end if;
  return new;
end;
$$;
revoke execute on function public.sync_enquiry_status_from_quotation() from public, anon, authenticated;
create trigger quotations_sync_status after insert or update on public.quotations
  for each row execute function public.sync_enquiry_status_from_quotation();

create table public.enquiry_messages (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  sender_id uuid not null,
  sender_role text not null check (sender_role in ('buyer','admin')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index enquiry_messages_enquiry_idx on public.enquiry_messages (enquiry_id, created_at);
grant select, insert on public.enquiry_messages to authenticated;
grant all on public.enquiry_messages to service_role;
alter table public.enquiry_messages enable row level security;
create policy "Read messages of visible enquiries" on public.enquiry_messages for select to authenticated
  using (exists (select 1 from public.enquiries e where e.id = enquiry_id));
create policy "Send messages on visible enquiries" on public.enquiry_messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (select 1 from public.enquiries e where e.id = enquiry_id)
    and sender_role = case when public.has_role(auth.uid(), 'admin') then 'admin' else 'buyer' end
  );

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  file_path text not null,
  uploaded_by uuid,
  created_at timestamptz not null default now()
);
create index documents_enquiry_idx on public.documents (enquiry_id);
grant select, insert, delete on public.documents to authenticated;
grant all on public.documents to service_role;
alter table public.documents enable row level security;
create policy "Read general or own documents" on public.documents for select to authenticated
  using (enquiry_id is null or exists (select 1 from public.enquiries e where e.id = enquiry_id));
create policy "Admins add documents" on public.documents for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete documents" on public.documents for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

create policy "Admins upload documents" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and public.has_role(auth.uid(), 'admin'));
create policy "Admins read document files" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete document files" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and public.has_role(auth.uid(), 'admin'));

insert into public.products (category, slug, name, sort_order, description) values
('dry-fruits','raisins','Raisins',1,'Dried grapes traded in bulk for wholesale, food service and industrial buyers.'),
('dry-fruits','dates','Dates',2,'Whole dates supplied in bulk consignments for importers, wholesalers and distributors.'),
('dry-fruits','dried-figs','Dried Figs',3,'Dried figs offered for bulk trade to importers, wholesalers and food businesses.'),
('dry-fruits','dried-apricots','Dried Apricots',4,'Dried apricots traded in commercial quantities for wholesale and industrial buyers.'),
('dry-fruits','prunes','Prunes',5,'Dried plums supplied in bulk for wholesale, bakery and food service buyers.'),
('dry-fruits','dried-cranberries','Dried Cranberries',6,'Dried cranberries traded in bulk for bakery, confectionery and wholesale buyers.'),
('dry-fruits','dried-blueberries','Dried Blueberries',7,'Dried blueberries offered in commercial quantities to trade buyers.'),
('dry-fruits','dried-cherries','Dried Cherries',8,'Dried cherries supplied in bulk for wholesale and food industry buyers.'),
('dry-fruits','dried-mango','Dried Mango',9,'Dried mango traded in bulk for importers, wholesalers and snack brands.'),
('dry-fruits','dried-pineapple','Dried Pineapple',10,'Dried pineapple offered in commercial quantities for trade buyers.'),
('dry-fruits','dried-papaya','Dried Papaya',11,'Dried papaya supplied in bulk for wholesale and food industry buyers.'),
('nuts','almonds','Almonds',1,'Almonds traded in bulk for importers, wholesalers and food manufacturers.'),
('nuts','cashew-nuts','Cashew Nuts',2,'Cashew kernels supplied in commercial quantities to wholesale and industrial buyers.'),
('nuts','pistachios','Pistachios',3,'Pistachios traded in bulk for importers, wholesalers and confectionery buyers.'),
('nuts','walnuts','Walnuts',4,'Walnuts offered in bulk for wholesale, bakery and food service buyers.'),
('nuts','hazelnuts','Hazelnuts',5,'Hazelnuts supplied in commercial quantities for confectionery and wholesale buyers.'),
('nuts','macadamia-nuts','Macadamia Nuts',6,'Macadamia nuts traded in bulk for importers and premium food buyers.'),
('nuts','brazil-nuts','Brazil Nuts',7,'Brazil nuts offered in commercial quantities to wholesale buyers.'),
('nuts','pecans','Pecans',8,'Pecans supplied in bulk for bakery, confectionery and wholesale buyers.'),
('nuts','pine-nuts','Pine Nuts',9,'Pine nuts traded in commercial quantities for importers and food service buyers.'),
('dairy-products','milk-powder','Milk Powder',1,'Milk powder traded as a bulk dairy commodity for importers and food manufacturers.'),
('dairy-products','whole-milk-powder','Whole Milk Powder',2,'Whole milk powder supplied in commercial quantities for trade and industrial buyers.'),
('dairy-products','skimmed-milk-powder','Skimmed Milk Powder',3,'Skimmed milk powder traded in bulk for importers and food manufacturers.'),
('dairy-products','butter','Butter',4,'Butter offered as a bulk dairy commodity for wholesale and industrial buyers.'),
('dairy-products','ghee','Ghee',5,'Ghee supplied in bulk for importers, wholesalers and food service buyers.'),
('dairy-products','cheese','Cheese',6,'Cheese traded in commercial quantities for importers and distributors.'),
('dairy-products','dairy-cream','Dairy Cream',7,'Dairy cream offered in bulk for food service and industrial buyers.'),
('dairy-products','dairy-ingredients','Dairy Ingredients',8,'Dairy ingredients supplied to food manufacturers and trade buyers on enquiry.'),
('dairy-products','other-dairy-products','Other Dairy Products',9,'Further dairy commodities are available on enquiry. Tell us what you need.'),
('saffron-stigma','premium-saffron-stigma','Premium Saffron Stigma',1,'Red saffron stigma offered to trade buyers, with specifications shared against each batch.'),
('saffron-stigma','whole-saffron-threads','Whole Saffron Threads',2,'Whole saffron threads supplied in trade quantities, with batch details shared on quotation.'),
('saffron-stigma','bulk-saffron-stigma','Bulk Saffron Stigma',3,'Saffron stigma in bulk packs for importers, wholesalers and food businesses.'),
('saffron-stigma','export-grade-saffron','Export-Grade Saffron',4,'Saffron stigma prepared for international buyers, with documentation shared per shipment.');

update public.products set specifications = '[
 {"label":"Product form","value":""},{"label":"Product grade","value":""},{"label":"Moisture content","value":""},
 {"label":"Crocin value","value":""},{"label":"Safranal value","value":""},{"label":"Picrocrocin value","value":""},
 {"label":"ISO 3632 classification","value":""},{"label":"Laboratory reports","value":""},{"label":"Batch identification","value":""}
]'::jsonb where category = 'saffron-stigma';

insert into public.market_locations (country, kind, status) values
('India','sourcing','potential'),('Turkey','sourcing','potential'),('Spain','sourcing','potential'),
('Vietnam','sourcing','potential'),('New Zealand','sourcing','potential'),
('United Arab Emirates','destination','potential'),('Saudi Arabia','destination','potential'),
('United Kingdom','destination','potential'),('Germany','destination','potential'),
('Singapore','destination','potential'),('United States of America','destination','potential');
