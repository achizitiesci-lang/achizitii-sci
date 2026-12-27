// Verifică răspunsul asistentului față de listele omului. Nimic de aici nu salvează date.
function asistentCurata(r, x) {
  const obiect = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, sir = v => Array.isArray(v) ? v.slice(0, 40).map(obiect) : [];
  const scurt = (v, n) => ['string', 'number'].includes(typeof v) ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) : '';
  const cant = v => { const n = typeof v === 'number' ? v : /^\d+([.,]\d+)?$/.test(scurt(v, 20)) ? parseFloat(scurt(v, 20).replace(',', '.')) : 0; return isFinite(n) && n > 0 && n < 1e7 ? String(Math.round(n * 1000) / 1000).replace('.', ',') : ''; };
  const din = (v, l) => l.find(y => y.toLowerCase() === scurt(v, 200).toLowerCase()) || '';
  const data = v => { const s = scurt(v, 10), d = new Date(s + 'T12:00'); return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && ziua(d) === s ? s : ''; };
  const unice = l => l.filter((y, i) => l.findIndex(z => z.cod === y.cod) === i);
  r = obiect(r);
  const mesaj = scurt(r.mesaj, 400), santier = x.santiere.length === 1 ? x.santiere[0] : din(r.santier, x.santiere);
  const nimic = { tip: 'intrebare', mesaj: r.tip === 'intrebare' && mesaj || 'Nu am înțeles destul. Spuneți materialul, cantitatea sau comanda despre care este vorba.' };
  if (x.rol === 'Șofer') {
    const l = r.tip === 'curse' ? unice(sir(r.curse).filter(y => x.curse.some(c => c.cod === y.cod) && ['pornit', 'ridicat', 'livrat'].includes(y.pas)).map(y => ({ cod: y.cod, pas: y.pas, aviz: scurt(y.aviz, 60) }))) : [];
    return l.length ? { tip: 'curse', lista: l, mesaj } : nimic;
  }
  if (r.tip === 'comanda') {
    const linii = sir(r.linii).map(y => ({ m: scurt(y.material, 150), c: cant(y.cantitate), u: din(y.um, UM) })).filter(y => y.m), t = data(r.termen);
    return linii.length ? { tip: 'comanda', santier, bloc: din(r.bloc, x.blocuri), termen: r.termen === 'urgent' ? 'urgent' : t >= azi() ? t : '', linii, mesaj } : nimic;
  }
  if (r.tip === 'receptie') {
    const l = unice(sir(r.receptii).filter(y => x.dePrimit.some(c => c.cod === y.cod)).map(y => ({ cod: y.cod, cant: cant(y.cantitate), aviz: scurt(y.aviz, 60) })));
    return l.length ? { tip: 'receptie', lista: l, mesaj } : nimic;
  }
  const g = r.tip === 'registru' && REGISTRE.find(y => y.id === r.registru);
  if (!g) return nimic;
  const campuri = {};
  for (const [k, , tip, l] of g.campuri) { const v = obiect(r.campuri)[k], s = tip === 'nr' ? cant(v) : tip === 'date' ? data(v) : tip === 'lista' ? din(v, l === BLOCURI ? x.blocuri : l) : scurt(v, 200); if (s) campuri[k] = s; }
  return Object.keys(campuri).length ? { tip: 'registru', id: g.id, santier, campuri, mesaj } : nimic;
}
