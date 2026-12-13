// United States. Source: IIHS & Consumer Reports "teen vehicles" release, May 27, 2026 (a selection of it).
// https://www.iihs.org/ratings/safe-vehicles-for-teens
// price = Black Book median retail price (USD, April 2026) for the earliest listed model year.
// tier "best" = also has standard automatic emergency braking and good/acceptable headlights.

// "brand|model|years|size|tier|price|fuels|avoid|photo search"
const rows = [
  'Mazda|Mazda3|2019–2025|small|best|13200|petrol|2.5 Turbo|2019 Mazda3 sedan',
  'Mazda|CX-5|2018–2025 (built after 03/2018)|suv|best|13100|petrol|2.5 Turbo|File:2019 Mazda CX-5 SE-L NAV+ Diesel 2.2 Front.jpg',
  'Mazda|CX-30|2021–2025|suv|best|15900|petrol|2.5 Turbo|File:2020 Mazda CX-30 Preferred AWD, front left.jpg',
  'Subaru|Legacy|2020–2025|mid|best|16500|petrol|XT turbo|File:2020 Subaru Legacy Premium AWD, front 2.14.20.jpg',
  'Subaru|Forester|2019–2025|suv|best|15900|petrol||File:2019 Subaru Forester 2.5i Premium, front 10.6.19.jpg',
  'Subaru|Outback|2020–2025 (built after 10/2019)|mid|best|18700|petrol|XT turbo|File:2020 Subaru Outback AWD, front.jpg',
  'Toyota|Camry|2019–2025|mid|best|17300|petrol,hybrid|V6, TRD|2019 Toyota Camry LE',
  'Nissan|Altima|2021–2024|mid|best|17000|petrol|VC-Turbo|File:2022 Nissan Altima SV, front left, 05-03-2023.jpg',
  'Nissan|Rogue|2021–2023|suv|best|17200|petrol||2021 Nissan Rogue',
  'Kia|K5|2021–2024 (built after 11/2020)|mid|best|17500|petrol|GT|2021 Kia K5',
  'Chevrolet|Trailblazer|2021–2023|suv|best|16700|petrol||File:2021 Chevrolet Trailblazer LS AWD, front 12.12.20.jpg',
  'Ford|Bronco Sport|2021–2025|suv|best|18100|petrol|2.0 EcoBoost (Badlands)|File:2021 Ford Bronco Sport Big Bend, front right, 3-16-2021.jpg',
  'Volkswagen|Tiguan|2022–2024|suv|best|18200|petrol||File:2018 Volkswagen Tiguan SE Nav TDI - 1968cc 2.0 (150PS) Diesel - Indium Grey - 03-2024, Front.jpg',
  'Hyundai|Tucson|2022–2025|suv|best|19100|petrol,hybrid||2022 Hyundai Tucson SEL',
  'Nissan|Sentra|2015–2025|small|good|4700|petrol|SR Turbo, NISMO|2016 Nissan Sentra',
  'Nissan|Altima|2016–2020|mid|good|6900|petrol|3.5 V6|2016 Nissan Altima SR sedan',
  'Nissan|Rogue|2014–2020|suv|good|5900|petrol||File:Nissan Rogue SL (20423969434).jpg',
  'Chevrolet|Sonic|2015–2019 (built after 02/2015)|small|good|5300|petrol||2017 Chevrolet Sonic sedan',
  'Chevrolet|Malibu|2014–2025|mid|good|5800|petrol|2.0 Turbo|2016 Chevrolet Malibu',
  'Chevrolet|Equinox|2014–2024|suv|good|5700|petrol|V6, 2.0 Turbo|2018 Chevrolet Equinox',
  'Kia|Soul|2015–2025|small|good|5300|petrol|1.6 Turbo|File:2017 Kia Soul LX - Front.jpg',
  'Kia|Forte|2019–2024|small|good|8900|petrol|GT|File:2019 Kia Forte S front 3.20.19.jpg',
  'Kia|Niro Hybrid|2017–2022|suv|good|7800|hybrid||2017 Kia Niro',
  'Kia|Sportage|2017–2025|suv|good|8600|petrol|SX Turbo|2017 Kia Sportage',
  'Hyundai|Elantra|2017–2025|small|good|6100|petrol|Sport, N Line, N|File:2017 Hyundai Elantra, Front Right, 04-27-2021.jpg',
  'Hyundai|Sonata|2016–2025 (built after 10/2015)|mid|good|6900|petrol,hybrid|2.0 Turbo, N Line|2016 Hyundai Sonata',
  'Hyundai|Tucson|2016–2021|suv|good|7100|petrol||2016 Hyundai Tucson',
  'Mazda|Mazda3|2014–2018 (built after 10/2013)|small|good|6900|petrol||2014 Mazda3 sedan',
  'Mazda|CX-5|2014–2017 (built after 10/2013)|suv|good|8400|petrol||2014 Mazda CX-5',
  'Mazda|Mazda6|2016–2018|mid|good|8400|petrol|2.5 Turbo|2016 Mazda6 sedan',
  'Mazda|CX-3|2016–2019|suv|good|9000|petrol||File:2016 Mazda CX-3 GT front (20417088803).jpg',
  'Subaru|Impreza|2014–2025|small|good|8000|petrol|WRX, STI|File:2017 Subaru Impreza sedan front 4.11.18.jpg',
  'Subaru|Crosstrek|2016–2025|small|good|9000|petrol||2018 Subaru Crosstrek',
  'Honda|Civic|2014–2025|small|good|8100|petrol|Si, Type R|2016 Honda Civic sedan',
  'Honda|Accord|2013–2025|mid|good|8300|petrol,hybrid|V6, 2.0 Turbo|2013 Honda Accord sedan',
  'Ford|Fusion|2017–2020|mid|good|9000|petrol,hybrid|Sport V6|File:2017 Ford Fusion in Ingot Silver, front right, 02-14-2026.jpg',
  'Jeep|Compass|2017–2022 (built after 12/2016)|suv|good|7600|petrol||File:2018 Jeep Compass Latitude 2.4L front 4.20.19.jpg',
  'Volvo|S60|2012–2025|mid|good|6700|petrol|T6, T8, R-Design|File:2015 Volvo S60 T5 AWD Premier in Flamenco Red Metallic, front left, 2024-10-11.jpg',
];

export const US_CARS = rows.map((row) => {
  const [brand, model, years, size, tier, price, fuels, avoid, photo] = row.split('|');
  return {
    id: `us-${brand}-${model}-${years.slice(0, 4)}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    market: 'us', brand, model, years, size, tier, price: Number(price), fuels: fuels.split(','), avoid, photo,
  };
});
