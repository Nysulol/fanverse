-- Public profile: allow anyone to view collections of users with a public slug

create policy "Public collections are viewable"
  on public.collection_items for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = collection_items.user_id
        and p.public_profile_slug is not null
    )
  );
