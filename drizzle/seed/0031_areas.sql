-- Bengaluru areas for parents and tutors to pick from.
-- The app's "apartment / society" list now holds AREAS (the database table keeps its name, public.societies).
-- Generated from src/lib/areas.ts; keep the two in step (src/test/areas.test.ts checks).
--
-- Data only (run it with Lovable's data tool, not as a migration). Safe to run more than once.
-- Run it after 0030_real_schools_central_east.sql (which removes the sample societies).

delete from public.societies where is_placeholder;

insert into public.societies (name, slug, aliases, area, city, is_placeholder) values
  ('MG Road', 'mg-road', '{"Mahatma Gandhi Road","Brigade Road","Residency Road","Ashok Nagar"}', 'MG Road', 'Bengaluru', false),
  ('Richmond Town', 'richmond-town', '{"Richmond Road","Langford Town"}', 'Richmond Town', 'Bengaluru', false),
  ('Shivajinagar', 'shivajinagar', '{"Shivaji Nagar","Cunningham Road"}', 'Shivajinagar', 'Bengaluru', false),
  ('Vasanth Nagar', 'vasanth-nagar', '{"Vasanthnagar","Palace Road"}', 'Vasanth Nagar', 'Bengaluru', false),
  ('Ulsoor', 'ulsoor', '{"Halasuru"}', 'Ulsoor', 'Bengaluru', false),
  ('Frazer Town', 'frazer-town', '{"Pulikeshi Nagar"}', 'Frazer Town', 'Bengaluru', false),
  ('Cooke Town', 'cooke-town', '{}', 'Cooke Town', 'Bengaluru', false),
  ('Richards Town', 'richards-town', '{}', 'Richards Town', 'Bengaluru', false),
  ('Sadashivanagar', 'sadashivanagar', '{"Sadashiva Nagar","Sadashivnagar","RMV Extension"}', 'Sadashivanagar', 'Bengaluru', false),
  ('Malleshwaram', 'malleshwaram', '{"Malleswaram"}', 'Malleshwaram', 'Bengaluru', false),
  ('Indiranagar', 'indiranagar', '{"Indira Nagar","HAL 2nd Stage","HAL II Stage"}', 'Indiranagar', 'Bengaluru', false),
  ('Domlur', 'domlur', '{}', 'Domlur', 'Bengaluru', false),
  ('CV Raman Nagar', 'cv-raman-nagar', '{"C V Raman Nagar"}', 'CV Raman Nagar', 'Bengaluru', false),
  ('Koramangala', 'koramangala', '{}', 'Koramangala', 'Bengaluru', false),
  ('HSR Layout', 'hsr-layout', '{"HSR"}', 'HSR Layout', 'Bengaluru', false),
  ('BTM Layout', 'btm-layout', '{"BTM"}', 'BTM Layout', 'Bengaluru', false),
  ('Bellandur', 'bellandur', '{"Kadubeesanahalli","Devarabisanahalli"}', 'Bellandur', 'Bengaluru', false),
  ('Sarjapur Road', 'sarjapur-road', '{"Sarjapura Road","Kaikondrahalli","Carmelaram","Dommasandra","Choodasandra"}', 'Sarjapur Road', 'Bengaluru', false),
  ('Harlur', 'harlur', '{"Haralur","Kasavanahalli"}', 'Harlur', 'Bengaluru', false),
  ('Marathahalli', 'marathahalli', '{"Munnekolala"}', 'Marathahalli', 'Bengaluru', false),
  ('Whitefield', 'whitefield', '{"ITPL","Kadugodi","Hope Farm"}', 'Whitefield', 'Bengaluru', false),
  ('Varthur', 'varthur', '{"Gunjur"}', 'Varthur', 'Bengaluru', false),
  ('Brookefield', 'brookefield', '{"Brookfield","Kundalahalli"}', 'Brookefield', 'Bengaluru', false),
  ('Mahadevapura', 'mahadevapura', '{}', 'Mahadevapura', 'Bengaluru', false),
  ('Hoodi', 'hoodi', '{}', 'Hoodi', 'Bengaluru', false),
  ('KR Puram', 'kr-puram', '{"K R Puram","Krishnarajapuram"}', 'KR Puram', 'Bengaluru', false),
  ('Banaswadi', 'banaswadi', '{}', 'Banaswadi', 'Bengaluru', false),
  ('Kalyan Nagar', 'kalyan-nagar', '{"HRBR Layout","HRBR"}', 'Kalyan Nagar', 'Bengaluru', false),
  ('Kammanahalli', 'kammanahalli', '{}', 'Kammanahalli', 'Bengaluru', false),
  ('Hennur', 'hennur', '{"Hennur Road"}', 'Hennur', 'Bengaluru', false),
  ('Thanisandra', 'thanisandra', '{}', 'Thanisandra', 'Bengaluru', false),
  ('Hebbal', 'hebbal', '{}', 'Hebbal', 'Bengaluru', false),
  ('RT Nagar', 'rt-nagar', '{"R T Nagar"}', 'RT Nagar', 'Bengaluru', false),
  ('Sahakar Nagar', 'sahakar-nagar', '{"Sahakarnagar"}', 'Sahakar Nagar', 'Bengaluru', false),
  ('Yelahanka', 'yelahanka', '{"Yelahanka New Town"}', 'Yelahanka', 'Bengaluru', false),
  ('Yeshwanthpur', 'yeshwanthpur', '{"Yeshwantpur"}', 'Yeshwanthpur', 'Bengaluru', false),
  ('Rajajinagar', 'rajajinagar', '{}', 'Rajajinagar', 'Bengaluru', false),
  ('Basaveshwaranagar', 'basaveshwaranagar', '{"Basaveshwara Nagar"}', 'Basaveshwaranagar', 'Bengaluru', false),
  ('Vijayanagar', 'vijayanagar', '{"Vijaya Nagar"}', 'Vijayanagar', 'Bengaluru', false),
  ('Nagarbhavi', 'nagarbhavi', '{}', 'Nagarbhavi', 'Bengaluru', false),
  ('Rajarajeshwari Nagar', 'rajarajeshwari-nagar', '{"RR Nagar"}', 'Rajarajeshwari Nagar', 'Bengaluru', false),
  ('Jayanagar', 'jayanagar', '{}', 'Jayanagar', 'Bengaluru', false),
  ('JP Nagar', 'jp-nagar', '{"J P Nagar","Jayaprakash Nagar"}', 'JP Nagar', 'Bengaluru', false),
  ('Banashankari', 'banashankari', '{"BSK"}', 'Banashankari', 'Bengaluru', false),
  ('Basavanagudi', 'basavanagudi', '{}', 'Basavanagudi', 'Bengaluru', false),
  ('Padmanabhanagar', 'padmanabhanagar', '{"Padmanabha Nagar"}', 'Padmanabhanagar', 'Bengaluru', false),
  ('Kumaraswamy Layout', 'kumaraswamy-layout', '{}', 'Kumaraswamy Layout', 'Bengaluru', false),
  ('Uttarahalli', 'uttarahalli', '{}', 'Uttarahalli', 'Bengaluru', false),
  ('Kanakapura Road', 'kanakapura-road', '{}', 'Kanakapura Road', 'Bengaluru', false),
  ('Bannerghatta Road', 'bannerghatta-road', '{"BG Road","Hulimavu"}', 'Bannerghatta Road', 'Bengaluru', false),
  ('Begur', 'begur', '{"Hongasandra"}', 'Begur', 'Bengaluru', false),
  ('Electronic City', 'electronic-city', '{"E City"}', 'Electronic City', 'Bengaluru', false)
on conflict (slug) do update set
  name = excluded.name,
  aliases = excluded.aliases,
  area = excluded.area,
  is_placeholder = false;
