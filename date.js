const BLOCURI = ['Bloc B1', 'Bloc B2', 'Parcare', 'Organizare de șantier', 'Împrejmuire', 'Rețele exterioare', 'General'];
const UM = ['buc', 'm', 'm²', 'm³', 'kg', 't', 'l', 'sac', 'palet', 'rulou', 'set'];
const FURNIZORI = [];
const MATERIALE = ['Ciment M400', 'Fortan 200', 'Diblu cu cui metalic 10x300', 'Disc pentru beton D230', 'Vată minerală 100 mm', 'Cuie D100', 'Plasă sudată 150x150', 'Adeziv polistiren', 'Cablu 3x2,5', 'Țeavă PVC D110'];
// Pentru fiecare rol: ce vede, ce nu vede și atribuțiile propuse în fișa postului
const ROLURI = {
  Responsabil: { functie: 'Responsabil de șantier', vede: 'Comenzile, registrele și rezumatul șantierelor sale', nu: 'Celelalte șantiere și lista angajaților',
    atributii: ['Comandă materialele pentru șantierele sale, până joi pentru săptămâna următoare', 'Folosește „Urgent” doar când lucrarea se oprește fără material', 'Confirmă la livrare cantitatea primită și numărul avizului', 'Completează registrele de beton, armătură, paleți, ore utilaj, utilaje și chei'] },
  'Achiziții': { functie: 'Specialist achiziții', vede: 'Comenzile, registrele și rezumatul tuturor șantierelor', nu: 'Lista angajaților',
    atributii: ['Preia comenzile, începând cu cele urgente', 'Alege furnizorul și stabilește cine livrează', 'Urmărește comenzile întârziate până la livrare'] },
  'Șofer': { functie: 'Șofer', vede: 'Doar cursele date lui', nu: 'Comenzile altor șoferi, registrele, rezumatul și lista angajaților',
    atributii: ['Marchează când ia comanda în lucru, când ridică marfa și când o livrează', 'Verifică marfa la ridicarea de la furnizor', 'Predă responsabilului avizul și marfa'] },
  Conducere: { functie: 'Conducere', vede: 'Rezumatul, comenzile și registrele tuturor șantierelor, fără modificări', nu: 'Lista angajaților',
    atributii: ['Urmărește comenzile urgente și întârziate pe șantiere'] },
  Administrator: { functie: 'Administrator aplicație', vede: 'Angajații și drepturile lor, plus rezumatul, comenzile și registrele, fără modificări', nu: 'Parolele angajaților',
    atributii: ['Creează și închide conturile angajaților', 'Stabilește funcția, rolul și șantierele fiecăruia', 'Ține la zi fișele posturilor'] }
};
const FURNIZORUL = 'Livrează furnizorul';
// Câmp: [cheie, etichetă, tip, listă, obligatoriu]
const REGISTRE = [
  { id: 'beton', nume: 'Beton', un: 'turnare', campuri: [['data', 'Data', 'date', 0, 1], ['element', 'Bloc / Element / Cotă', 'text', 0, 1], ['clasa', 'Clasă', 'lista', ['C8/10', 'C12/15', 'C16/20', 'C20/25', 'C25/30', 'C30/37'], 1], ['proiect', 'Cantitate din proiect (m³)', 'nr'], ['livrat', 'Cantitate livrată (m³)', 'nr', 0, 1], ['aviz', 'Nr. aviz', 'text'], ['nota', 'Notă', 'text']],
    titlu: r => r.element, val: r => nr(r.livrat) + ' m³', sub: r => r.clasa + (r.proiect ? ', surplus ' + nr(r.livrat - r.proiect) + ' m³' : ''), total: l => [['m³ livrați', suma(l, 'livrat')], ['m³ surplus', suma(l.filter(r => r.proiect), r => r.livrat - r.proiect)]] },
  { id: 'armatura', nume: 'Armătură', un: 'livrare', campuri: [['data', 'Data', 'date', 0, 1], ['furnizor', 'Furnizor', 'sugestii', FURNIZORI, 1], ['aviz', 'Nr. aviz / factură', 'text'], ['bloc', 'Bloc', 'lista', BLOCURI], ...['D8', 'D10', 'D12', 'D14', 'D16', 'D18', 'D20', 'D25', 'D28', 'D32'].map(d => [d, d + ' (t)', 'nr']), ['nota', 'Notă', 'text']],
    titlu: r => r.furnizor, val: r => nr(totArm(r)) + ' t', sub: r => Object.keys(r).filter(k => /^D\d/.test(k) && r[k]).map(k => k + ': ' + nr(r[k]) + ' t').join(', '), total: l => [['tone livrate', suma(l, totArm)]] },
  { id: 'paleti', nume: 'Paleți', un: 'mișcare', campuri: [['data', 'Data', 'date', 0, 1], ['miscare', 'Mișcare', 'lista', ['Intrare', 'Retur'], 1], ['furnizor', 'Furnizor', 'sugestii', FURNIZORI, 1], ['nr', 'Nr. paleți', 'nr', 0, 1], ['aviz', 'Nr. aviz', 'text'], ['nota', 'Notă', 'text']],
    titlu: r => r.furnizor, val: r => (r.miscare === 'Retur' ? '−' : '+') + nr(r.nr), sub: r => r.miscare, total: l => [['paleți pe șantier', suma(l, semn)]] },
  { id: 'ore', nume: 'Ore utilaj', un: 'zi de lucru', campuri: [['data', 'Data', 'date', 0, 1], ['utilaj', 'Utilaj', 'sugestii', ['Macara turn', 'Buldoexcavator', 'Bobcat', 'Miniexcavator', 'Pompă beton'], 1], ['fel', 'Propriu / arendat', 'lista', ['Propriu', 'Arendat']], ['ore', 'Ore lucrate', 'nr', 0, 1], ['operator', 'Operator', 'text'], ['nota', 'Notă', 'text']],
    titlu: r => r.utilaj, val: r => nr(r.ore) + ' h', sub: r => [r.fel, r.operator].filter(Boolean).join(', '), total: l => [['ore luna aceasta', suma(l.filter(r => r.data.slice(0, 7) === azi().slice(0, 7)), 'ore')]] },
  { id: 'utilaje', nume: 'Utilaje SCI', un: 'mișcare', campuri: [['data', 'Data', 'date', 0, 1], ['miscare', 'Mișcare', 'lista', ['Primire', 'Predare'], 1], ['inventar', 'Nr. inventar', 'text', 0, 1], ['denumire', 'Denumire', 'text', 0, 1], ['persoana', 'De la / Către', 'text'], ['responsabil', 'Responsabil pe șantier', 'text'], ['stare', 'Stare', 'lista', ['Funcțional', 'Defect', 'În reparație'], 1], ['act', 'Nr. act predare-primire', 'text'], ['nota', 'Notă', 'text']],
    titlu: r => r.denumire, val: r => r.stare, sub: r => r.miscare + ', nr. ' + r.inventar + (r.responsabil ? ', ' + r.responsabil : ''), total: l => { const p = peSantier(l); return [['pe șantier', p.length], ['defecte sau în reparație', p.filter(r => r.stare !== 'Funcțional').length]]; } },
  { id: 'chei', nume: 'Chei', un: 'predare', campuri: [['data', 'Data predării', 'date', 0, 1], ['bloc', 'Bloc', 'lista', BLOCURI, 1], ['apartament', 'Apartament', 'text', 0, 1], ['nr', 'Nr. chei', 'nr', 0, 1], ['primit', 'Primit de', 'text', 0, 1], ['restituit', 'Data restituirii', 'date'], ['nota', 'Notă', 'text']],
    titlu: r => r.bloc + ', ap. ' + r.apartament, val: r => r.restituit ? 'Restituite' : 'La ' + r.primit, sub: r => nr(r.nr) + (r.nr === 1 ? ' cheie' : ' chei'), total: l => [['predări nerestituite', l.filter(r => !r.restituit).length]] }
];
function doi(n) { return ('0' + n).slice(-2); }
function ziua(d) { return d.getFullYear() + '-' + doi(d.getMonth() + 1) + '-' + doi(d.getDate()); }
function azi() { return ziua(new Date()); }
function peste(n) { const d = new Date(); d.setDate(d.getDate() + n); return ziua(d); }
function nr(x) { return (Math.round((+x || 0) * 100) / 100).toLocaleString('ro-RO'); }
function suma(l, k) { return l.reduce((s, r) => s + (+(typeof k === 'function' ? k(r) : r[k]) || 0), 0); }
function semn(r) { return r.miscare === 'Retur' ? -r.nr : +r.nr; }
function totArm(r) { return Object.keys(r).filter(k => /^D\d/.test(k)).reduce((s, k) => s + (+r[k] || 0), 0); }
// ultima mișcare a fiecărui utilaj; rămâne pe șantier dacă a fost primire
function peSantier(l) { const u = {}; [...l].sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.id - b.id).forEach(r => { u[r.inventar] = r; }); return Object.values(u).filter(r => r.miscare === 'Primire'); }

/* Comanda de beton, așa cum o citește furnizorul în grup */
const CLASE_BETON = ['C8/10', 'C12/15', 'C16/20 simplu', 'C16/20 pe prundiș', 'C20/25 simplu', 'C20/25 pe prundiș', 'C25/30 simplu', 'C25/30 pe prundiș', 'C30/37'];
/** Ce s-a schimbat într-o comandă de beton, pe înțelesul furnizorului. */
function schimbariBeton(v, n) {
  const z = d => d.split('-').reverse().join('.'), beton = o => o.linii.map(l => String(l.cant).replace('.', ',') + ' m³ ' + l.clasa + (l.nota ? ', ' + l.nota : '')).join(' + ');
  const turnare = o => o.turnare === 'pompa' ? 'cu pompa' + (o.pompa ? ', ' + String(o.pompa).replace('.', ',') + ' m' : '') : 'din jgheab';
  return [['Data', o => z(o.data)], ['Ora', o => o.ora], ['Cantitatea', beton], ['Betonare', turnare], ['Servicii pompare', o => o.pompare], ['Element', o => [o.element, o.bloc].filter(Boolean).join(', ')], ['Tasare con', o => o.tasare], ['Anti-îngheț', o => o.inghet && o.inghet + ' °C'],
    ['Contact', o => o.contact], ['Mențiune', o => o.nota], ['Compania', o => o.companie], ['Locația', o => o.locatie]]
    .filter(([, f]) => String(f(v) || '') !== String(f(n) || '')).map(([t, f]) => t + ': ' + (f(n) || 'fără') + ' (era ' + (f(v) || 'necompletat') + ')');
}
const totalBeton = l => Math.round(l.reduce((s, x) => s + (+x.cant || 0), 0) * 100) / 100;
function mesajBeton(o) {
  const m3 = x => String(x).replace('.', ',') + ' m³', r = (t, v) => v ? t + ': ' + v : null, l = o.linii;
  return ['Bună ziua!', r('Comanda', o.cod), r('Compania', o.companie), r('Locația', o.locatie), r('Data', o.data.split('-').reverse().join('.')), r('Ora', o.ora), '',
    'Element betonare: ' + o.element + (o.bloc ? ', ' + o.bloc : ''),
    'Cantitatea: ' + (l.length > 1 ? '' : m3(l[0].cant) + ' ' + l[0].clasa + (l[0].nota ? ', ' + l[0].nota : '')),
    ...(l.length > 1 ? l.map(x => m3(x.cant) + ' ' + x.clasa + (x.nota ? ', ' + x.nota : '')).concat('Total: ' + m3(totalBeton(l))) : []), '',
    'Betonare: ' + (o.turnare === 'pompa' ? 'cu pompa' + (o.pompa ? ', ' + String(o.pompa).replace('.', ',') + ' m' : '') : 'din jgheab'),
    o.turnare === 'pompa' ? r('Servicii pompare', o.pompare) : null, r('Tasare con', o.tasare), r('Plastifiant anti-îngheț', o.inghet && o.inghet + ' °C'), r('Mențiune', o.nota),
    r('Nr. de contact', o.contact), 'Mulțumesc.'].filter(x => x !== null).join('\n');
}
