
create policy "Deny Data API access to Audio"
on public."Audio"
for all
to anon, authenticated
using (false)
with check (false);
;
