-- DEMO seed data. Replace school names, locations and projects with real, approved records.

insert into public.categories (slug, name, division, sort_order) values
  ('shirts', 'Shirts', 'school', 1),
  ('trousers-skirts', 'Trousers & Skirts', 'school', 2),
  ('sportswear', 'Sportswear', 'school', 3),
  ('ties-belts-badges', 'Ties, Belts & Badges', 'school', 4),
  ('bags-accessories', 'Bags & Accessories', 'school', 5),
  ('graduation', 'Graduation', 'school', 6);

insert into public.schools (slug, name, island, colours) values
  ('demo-school-hulhumale', 'Demo School — Hulhumalé', 'Hulhumalé', 'Navy & White'),
  ('demo-school-male', 'Demo School — Malé', 'Malé', 'Maroon & White'),
  ('demo-school-kulhudhuffushi', 'Demo School — Kulhudhuffushi', 'Kulhudhuffushi', 'Green & White');

insert into public.products (slug, name, description, category_id, base_price) values
  ('school-shirt-white-short-sleeve', 'Classic School Shirt — Short Sleeve', 'Breathable poly-cotton school shirt.', (select id from public.categories where slug = 'shirts'), 185),
  ('pleated-school-skirt', 'Pleated School Skirt', 'Knife-pleated skirt with elastic-back waist.', (select id from public.categories where slug = 'trousers-skirts'), 260),
  ('graduation-gown', 'Graduation Gown & Stole', 'Ceremonial gown with satin stole.', (select id from public.categories where slug = 'graduation'), 650);

insert into public.product_variants (product_id, size, colour, stock)
select p.id, s.size, 'White', 20 from public.products p, (values ('24'), ('26'), ('28'), ('30')) as s(size)
where p.slug = 'school-shirt-white-short-sleeve';

insert into public.school_products (school_id, product_id)
select s.id, p.id from public.schools s cross join public.products p;

insert into public.locations (name, island, address, sort_order) values
  ('Kan’bulo Hulhumalé — Flagship', 'Hulhumalé', 'Address to be confirmed', 1),
  ('Kan’bulo Hulhumalé — Phase II', 'Hulhumalé', 'Address to be confirmed', 2),
  ('Kan’bulo Malé', 'Malé', 'Address to be confirmed', 3),
  ('Kan’bulo Malé — Workshop', 'Malé', 'Address to be confirmed', 4),
  ('Kan’bulo Kulhudhuffushi', 'Kulhudhuffushi', 'Address to be confirmed', 5);

insert into public.site_content (key, value) values
  ('home.hero', '{"title": "Made to Represent.", "cta_primary": "Shop School Essentials", "cta_secondary": "Request Corporate Quote"}');
