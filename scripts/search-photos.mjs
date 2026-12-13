// Lists Commons candidates: node scripts/search-photos.mjs "query" ["query" ...]
for (const q of process.argv.slice(2)) {
  const params = new URLSearchParams({ action: 'query', format: 'json', list: 'search', srnamespace: 6, srlimit: 25, srsearch: `filetype:bitmap ${q}` });
  let data;
  for (let i = 1; i <= 6 && !data; i++) {
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { headers: { 'user-agent': 'MyFirstCar-photo-fetch/0.1' } });
    if (res.ok) data = await res.json();
    else await new Promise((r) => setTimeout(r, 60000 * i));
  }
  if (!data) { console.log(`rate limited: ${q}`); continue; }
  console.log(`\n## ${q}`);
  for (const r of data.query.search) if (!/interior|engine|rear|dashboard|cockpit/i.test(r.title)) console.log(r.title);
  await new Promise((r) => setTimeout(r, 6000));
}
