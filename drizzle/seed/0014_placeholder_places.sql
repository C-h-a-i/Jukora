-- Sample data for the parent homepage (run once after 0014_places_and_subjects.sql; safe to re-run).
-- These are obviously fake and labelled "sample" in search; they're never indexed by search engines.
-- Delete them once real schools and societies are added.

insert into public.schools (name, slug, area, board, is_placeholder)
select 'Example School ' || n || ' (placeholder)', 'example-school-' || n,
       (array['Jayanagar','Koramangala','Indiranagar','HSR Layout','Whitefield','Malleshwaram','JP Nagar','BTM Layout','Banashankari','Hebbal'])[n],
       (array['cbse','icse','state','cbse','icse','state','cbse','state','icse','cbse'])[n], true
from generate_series(1, 10) n
on conflict do nothing;

insert into public.societies (name, slug, area, is_placeholder)
select 'Example Apartments ' || n || ' (placeholder)', 'example-apartments-' || n,
       (array['Jayanagar','Koramangala','Indiranagar','HSR Layout','Whitefield','Malleshwaram','JP Nagar','BTM Layout','Banashankari','Hebbal'])[n], true
from generate_series(1, 10) n
on conflict do nothing;

