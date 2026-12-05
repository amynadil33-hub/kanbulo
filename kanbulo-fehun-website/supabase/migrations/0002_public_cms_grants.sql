-- Allow the public storefront to read only rows permitted by the RLS policies
-- created in 0001_init.sql. Orders, quotes and admin users are intentionally
-- excluded from this grant.

grant usage on schema public to anon, authenticated;

grant select on table
  public.categories,
  public.schools,
  public.products,
  public.product_variants,
  public.school_products,
  public.projects,
  public.locations,
  public.posts,
  public.site_content
to anon, authenticated;

notify pgrst, 'reload schema';
