INSERT INTO destinations(name, slug, region, summary, seed_image, seed_alt) VALUES
('Ganpatipule','ganpatipule','Maharashtra','Quiet beaches and village roads along the Konkan coast.','/images/ganpatipule.webp','Ganpatipule beach viewed from the hills'),
('Kolhapur','kolhapur','Maharashtra','Palace courtyards, local kitchens and living Maratha heritage.','/images/kolhapur.webp','The New Palace in Kolhapur'),
('Amba Ghat','amba-ghat','Maharashtra','Winding roads and green ridges in the Western Ghats.','/images/amba-ghat.webp','Green ridges of Amba Ghat'),
('Dajipur','dajipur','Maharashtra','A quieter side of the Western Ghats in the Radhanagari region.','/images/dajipur.webp','Water and forest around Radhanagari');
INSERT INTO packages(destination_id,name,slug,category,summary,description,price,minimum,days,nights,meals,accommodation,transportation,highlights,inclusions,exclusions,itinerary,published,featured)
SELECT d.id, s.name, d.slug || '-' || s.suffix, s.category, d.summary, s.description, s.price, s.minimum,s.days,s.nights,s.meals,s.stay,s.transport,
       jsonb_build_array(s.highlight), jsonb_build_array(s.included), '["Travel to the meeting point","Personal expenses"]', s.itinerary::jsonb, true, true
FROM destinations d JOIN (VALUES
('ganpatipule','Ganpatipule Coastal Escape','coastal-escape','Beach and relaxation','Spend a relaxed weekend on the Konkan coast with beach walks and time to explore at your own pace.',2499,2,2,1,'Breakfast on day two','One night in a local guesthouse',NULL,'Konkan coastline','Guesthouse and breakfast','["Arrive and take a coastal walk","Breakfast and independent exploration"]'),
('kolhapur','Kolhapur Heritage Trail','heritage-trail','Heritage and culture','Explore the city through its palace architecture, markets and traditional cuisine.',1799,2,1,0,'Local lunch',NULL,'Local transfers','Palace architecture and market streets','Local lunch and transfers','["City heritage walk and local lunch"]'),
('amba-ghat','Amba Ghat Mountain Retreat','mountain-retreat','Mountains and nature','Take time for hill views, forest edges and a quiet overnight stay in the Ghats.',2999,4,2,1,'Breakfast on day two','One night in a hillside guesthouse',NULL,'Western Ghats viewpoints','Guesthouse and breakfast','["Check in and explore a nearby viewpoint","Breakfast and a short hillside walk"]'),
('dajipur','Dajipur Wilderness Experience','wilderness-experience','Wildlife and nature','Explore the forest landscapes of the Radhanagari region. Access and wildlife sightings depend on local conditions.',3499,4,2,1,NULL,'One night near Radhanagari','Local transfers','Forest landscapes','Overnight stay and transfers','["Orient yourself in the Radhanagari region","Explore accessible forest surroundings"]')
) AS s(destination,name,suffix,category,description,price,minimum,days,nights,meals,stay,transport,highlight,included,itinerary)
ON d.slug = s.destination;
