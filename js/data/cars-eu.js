// Europe. Checked in December 2026.
// ncap/ncapYear: Euro NCAP standard rating (no optional safety pack), from euroncap.com or Wikipedia.
// Only cars with 4 stars or more are listed: Suzuki Swift (2017), Kia Rio (2017) and
// Dacia Sandero III (2021) are left out on purpose.
// kw/kg: one common modest engine and its approximate kerb weight.
// price: rough EUR asking price of the cheaper used examples in Germany (estimate, not a quote).
// reliability: ADAC breakdown statistics 2026.

// "brand|model|years|size|ncap|ncapYear|kw|kg|price|fuels|reliability|avoid|photo search"
const rows = [
  'Volkswagen|Polo|2017–today|small|5|2022|70|1110|8000|petrol|good|GTI|File:2018 VW Polo Comfortline Napred.jpg',
  'Volkswagen|Golf 7|2012–2020|compact|5|2012|81|1250|11900|petrol||GTI, GTD, GTE, R|File:VW Golf 1.2 TSI BlueMotion Technology Comfortline (VII) – Frontansicht, 4. Januar 2014, Düsseldorf.jpg',
  'Škoda|Fabia III|2014–2021|small|5|2014|70|1090|5300|petrol|good|Monte Carlo 110 PS|File:2018 Skoda Fabia facelift 1.0 Front.jpg',
  'Škoda|Fabia IV|2021–today|small|5|2021|70|1200|12000|petrol|good|Monte Carlo 1.5 TSI|Skoda Fabia IV front',
  'Škoda|Octavia III|2013–2020|compact|5|2013|81|1220|8700|petrol||RS|Skoda Octavia III front',
  'SEAT|Ibiza V|2017–today|small|5|2022|70|1080|8500|petrol|good|FR 1.5 TSI|File:2018 SEAT Ibiza SE Technology MPi 1.0 Front.jpg',
  'SEAT|León III|2012–2020|compact|5|2012|81|1230|8000|petrol||Cupra|Seat Leon III front',
  'Renault|Clio IV|2012–2019|small|5|2012|66|1020|6000|petrol||R.S., GT|File:2016 Renault Clio Dynamique S NAV DCi 1.5 Front.jpg',
  'Renault|Clio V|2019–2025|small|5|2019|67|1110|9000|petrol,hybrid||R.S. Line 140 PS|Renault Clio V front',
  'Peugeot|208 II|2019–today|small|4|2019|55|1055|10000|petrol||GT 130 PS|File:Peugeot 208 II 1.2 PureTech 100 (2020) (52066302142).jpg',
  'Opel|Corsa E|2014–2019|small|4|2014|66|1150|5000|petrol||OPC, GSi|File:2016 Vauxhall Corsa Limited Edition 1.4 Front.jpg',
  'Opel|Corsa F|2019–today|small|4|2019|55|1055|9000|petrol||GS 130 PS|File:Opel Corsa F 1.2 (2021) (52141594468).jpg',
  'Ford|Fiesta|2017–2023|small|5|2017|63|1150|7000|petrol||ST|Ford Fiesta 2018 Titanium front',
  'Ford|Focus|2018–2025|compact|5|2019|92|1312|10000|petrol||ST|Ford Focus IV Titanium front',
  'Toyota|Yaris III|2011–2020|small|5|2017|51|1000|7000|petrol,hybrid||GRMN|File:2018 Toyota Yaris Design VVT-I HEV CVT 1.5 Front.jpg',
  'Toyota|Yaris IV|2020–today|small|4|2025|85|1175|15000|hybrid|weak|GR Yaris|File:Toyota YARIS HYBRID G 2WD (6AA-MXPH10-AHXGB) front.jpg',
  'Toyota|Corolla|2019–today|compact|5|2019|90|1400|17000|hybrid||GR Sport 2.0|Toyota Corolla E210 hybrid hatchback front',
  'Mazda|2|2015–today|small|4|2015|66|1050|5200|petrol|good||Mazda2 DJ front',
  'Mazda|3|2019–today|compact|5|2019|90|1346|15000|petrol|||Mazda3 BP hatchback front',
  'Honda|Jazz III|2015–2020|small|5|2015|75|1050|9000|petrol||1.5 i-VTEC|Honda Jazz 2016 front',
  'Honda|Jazz IV|2020–today|small|5|2020|80|1246|16000|hybrid|||File:Honda Jazz e HEV (2022) (53322700161).jpg',
  'Hyundai|i20 (2014)|2014–2020|small|4|2015|62|1050|6000|petrol|||File:2018 Hyundai i20 SE MPi 1.2 Front.jpg',
  'Hyundai|i20 (2020)|2020–today|small|4|2021|62|1100|10900|petrol||N, N Line 120 PS|File:Hyundai i20 1.2 (2023) (53507147591).jpg',
  'Hyundai|i30|2017–today|compact|5|2017|81|1250|9000|petrol||N|Hyundai i30 PD front',
  'Kia|Ceed|2018–today|compact|4|2019|73|1240|12000|petrol||GT|File:2019 Kia Ceed Blue Edition ISG S-A 1.4 Front.jpg',
  'Audi|A1 (2010)|2010–2018|small|5|2010|70|1090|8000|petrol|good|S1|Audi A1 8X front',
  'Audi|A1 (2018)|2018–today|small|5|2019|70|1165|14000|petrol|good|40 TFSI|Audi A1 GB front',
  'Audi|A3|2012–2020|compact|5|2012|81|1250|10000|petrol||S3, RS 3|File:Audi A3 SportBack 2017 (front right side).jpg',
];

export const EU_CARS = rows.map((row) => {
  const [brand, model, years, size, ncap, ncapYear, kw, kg, price, fuels, reliability, avoid, photo] = row.split('|');
  return {
    id: `eu-${brand}-${model}`.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
    market: 'eu', brand, model, years, size, ncap: Number(ncap), ncapYear: Number(ncapYear), kw: Number(kw), kg: Number(kg),
    price: Number(price), fuels: fuels.split(','), reliability, avoid, photo,
  };
});
