-- Real schools for the launch areas, replacing the 10 sample schools and 10 sample societies.
-- Areas: Indiranagar, Ulsoor, MG Road, Richmond Town, Vasanth Nagar, Richards Town, Koramangala,
--        Whitefield, Marathahalli, Varthur, Sarjapur Road, Bellandur, Sadashivanagar, Malleshwaram.
--
-- Data only (run it with Lovable's data tool, not as a migration). Safe to run more than once.
--
-- `area` uses the exact names in src/lib/areas.ts, so a tutor who picks "Koramangala" as their
-- area is recognised as near every Koramangala school in search.
-- `board` is the school's main board; left empty where a school runs several and none is main.
-- `aliases` are what parents actually type ("NPS", "TISB", "Bishop Cotton Boys").

-- 1. Remove the samples. Students or tutor pages that pointed at one keep the typed name
--    (school_id / society_id become empty).
delete from public.schools where is_placeholder;
delete from public.societies where is_placeholder;

-- 2. Add the real schools (updates them in place if this file is run again).
insert into public.schools (name, slug, aliases, area, city, board, is_placeholder) values
  -- Indiranagar / Ulsoor
  ('National Public School, Indiranagar', 'nps-indiranagar', '{"NPS Indiranagar","NPS"}', 'Indiranagar', 'Bengaluru', 'cbse', false),
  ('New Horizon Public School', 'new-horizon-public-school-indiranagar', '{"NHPS","New Horizon"}', 'Indiranagar', 'Bengaluru', 'icse', false),
  ('Sree Cauvery School', 'sree-cauvery-school-indiranagar', '{"Cauvery School"}', 'Indiranagar', 'Bengaluru', 'cbse', false),
  ('The Frank Anthony Public School', 'frank-anthony-public-school', '{"Frank Anthony","FAPS"}', 'Ulsoor', 'Bengaluru', 'icse', false),

  -- MG Road and central Bengaluru
  ('Bishop Cotton Boys'' School', 'bishop-cotton-boys-school', '{"Bishop Cotton Boys","BCBS","Cottons"}', 'MG Road', 'Bengaluru', 'icse', false),
  ('Bishop Cotton Girls'' School', 'bishop-cotton-girls-school', '{"Bishop Cotton Girls","BCGS"}', 'MG Road', 'Bengaluru', 'icse', false),
  ('St. Joseph''s Boys'' High School', 'st-josephs-boys-high-school', '{"SJBHS","St Josephs Boys","St Joseph''s Boys"}', 'MG Road', 'Bengaluru', 'icse', false),
  ('Baldwin Boys'' High School', 'baldwin-boys-high-school', '{"Baldwin Boys","Baldwins"}', 'Richmond Town', 'Bengaluru', 'icse', false),
  ('Baldwin Girls'' High School', 'baldwin-girls-high-school', '{"Baldwin Girls"}', 'Richmond Town', 'Bengaluru', 'icse', false),
  ('Cathedral High School', 'cathedral-high-school', '{"Cathedral"}', 'Richmond Town', 'Bengaluru', 'icse', false),
  ('Sophia High School', 'sophia-high-school', '{"Sophia"}', 'Vasanth Nagar', 'Bengaluru', 'icse', false),
  ('Clarence High School', 'clarence-high-school', '{"Clarence"}', 'Richards Town', 'Bengaluru', 'icse', false),

  -- Koramangala
  ('National Public School, Koramangala', 'nps-koramangala', '{"NPS Koramangala","NPS"}', 'Koramangala', 'Bengaluru', 'cbse', false),
  ('Bethany High School', 'bethany-high-school-koramangala', '{"Bethany"}', 'Koramangala', 'Bengaluru', 'icse', false),
  ('St. Francis School, Koramangala', 'st-francis-school-koramangala', '{"St Francis","St. Francis High School"}', 'Koramangala', 'Bengaluru', 'icse', false),

  -- Whitefield / Marathahalli / Varthur
  ('Deens Academy', 'deens-academy-whitefield', '{"Deens"}', 'Whitefield', 'Bengaluru', 'cbse', false),
  ('Vydehi School of Excellence', 'vydehi-school-of-excellence', '{"Vydehi School","Vydehi"}', 'Whitefield', 'Bengaluru', 'cbse', false),
  ('Whitefield Global School', 'whitefield-global-school', '{"WGS"}', 'Whitefield', 'Bengaluru', 'cbse', false),
  ('Chrysalis High, Whitefield', 'chrysalis-high-whitefield', '{"Chrysalis Whitefield","Chrysalis"}', 'Whitefield', 'Bengaluru', 'cbse', false),
  ('Ekya School, ITPL', 'ekya-school-itpl', '{"Ekya ITPL","Ekya"}', 'Whitefield', 'Bengaluru', null, false),
  ('VIBGYOR High, Marathahalli', 'vibgyor-high-marathahalli', '{"Vibgyor Marathahalli","Vibgyor"}', 'Marathahalli', 'Bengaluru', 'icse', false),
  ('Chrysalis High, Varthur', 'chrysalis-high-varthur', '{"Chrysalis Varthur"}', 'Varthur', 'Bengaluru', 'icse', false),

  -- Sarjapur Road
  ('Greenwood High International School', 'greenwood-high-sarjapur-road', '{"Greenwood High","Greenwood","GHIS"}', 'Sarjapur Road', 'Bengaluru', 'icse', false),
  ('Delhi Public School, Bangalore East', 'dps-bangalore-east', '{"DPS East","DPS Sarjapur","Delhi Public School East","DPS"}', 'Sarjapur Road', 'Bengaluru', 'cbse', false),
  ('Indus International School', 'indus-international-school-bangalore', '{"Indus"}', 'Sarjapur Road', 'Bengaluru', 'ib', false),
  ('The International School Bangalore', 'the-international-school-bangalore', '{"TISB"}', 'Sarjapur Road', 'Bengaluru', 'ib', false),
  ('Inventure Academy', 'inventure-academy', '{"Inventure"}', 'Sarjapur Road', 'Bengaluru', null, false),
  ('Oakridge International School, Sarjapur Road', 'oakridge-sarjapur-road', '{"Oakridge"}', 'Sarjapur Road', 'Bengaluru', null, false),
  ('Glentree Academy, Sarjapur Road', 'glentree-academy-sarjapur-road', '{"Glentree"}', 'Sarjapur Road', 'Bengaluru', 'cbse', false),
  ('Orchids The International School, Sarjapur Road', 'orchids-sarjapur-road', '{"Orchids Sarjapur","Orchids"}', 'Sarjapur Road', 'Bengaluru', 'cbse', false),
  ('Notre Dame Academy', 'notre-dame-academy-choodasandra', '{"Notre Dame"}', 'Sarjapur Road', 'Bengaluru', 'icse', false),
  ('Asia Pacific World School', 'asia-pacific-world-school', '{"APWS"}', 'Sarjapur Road', 'Bengaluru', null, false),

  -- Bellandur
  ('New Horizon Gurukul', 'new-horizon-gurukul', '{"NHG"}', 'Bellandur', 'Bengaluru', 'cbse', false),
  ('GEAR Innovative International School', 'gear-innovative-international-school', '{"GEAR School","Gear"}', 'Bellandur', 'Bengaluru', 'cbse', false),
  ('Narayana e-Techno School, Bellandur', 'narayana-e-techno-bellandur', '{"Narayana Bellandur","Narayana"}', 'Bellandur', 'Bengaluru', 'cbse', false),
  ('St. Peter''s School', 'st-peters-school-bellandur', '{"St Peters","St. Peters"}', 'Bellandur', 'Bengaluru', 'icse', false),
  ('Royale Concorde International School, Bellandur', 'royale-concorde-bellandur', '{"Royale Concorde"}', 'Bellandur', 'Bengaluru', 'cbse', false),

  -- Sadashivanagar / Malleshwaram
  ('Poornaprajna Education Centre', 'poornaprajna-education-centre', '{"PPEC","Poorna Prajna","Poornaprajna"}', 'Sadashivanagar', 'Bengaluru', 'cbse', false),
  ('Army Public School, Parachute Regiment Training Centre', 'army-public-school-prtc', '{"Army Public School","APS PRTC"}', 'Sadashivanagar', 'Bengaluru', 'cbse', false),
  ('Cluny Convent High School, Malleswaram', 'cluny-convent-malleswaram', '{"Cluny Convent","Cluny"}', 'Malleshwaram', 'Bengaluru', 'icse', false),
  ('Stella Maris School', 'stella-maris-school-malleswaram', '{"Stella Maris"}', 'Malleshwaram', 'Bengaluru', 'state', false)
on conflict (slug) do update set
  name = excluded.name,
  aliases = excluded.aliases,
  area = excluded.area,
  board = excluded.board,
  is_placeholder = false;
