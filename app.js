{
// ---------- Depozit: ultimele date primite de la server, sesiunea și formularele începute
const CHEIE = 'achizitii-sci-1';
const citeste = () => { try { return JSON.parse(localStorage.getItem(CHEIE)); } catch (e) { return null; } };
const S = Object.assign({ t: '', cine: 0, db: null, filtru: 'active', santier: '', cauta: '', ciorne: {} }, citeste() || {});
const tine = () => { try { localStorage.setItem(CHEIE, JSON.stringify(S)); } catch (e) { try { localStorage.setItem(CHEIE, JSON.stringify({ ...S, db: null })); } catch (y) {} } };

const $ = id => document.getElementById(id), app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const om = () => S.t && S.db && S.db.oameni.find(o => o.id === S.cine && o.activ);
const blocuri = s => { const l = S.db.blocuri[s]; return l && l.length ? l : BLOCURI; };
const toateSantierele = () => [...new Set(S.db.oameni.map(o => o.santiere || []).sort((a, b) => b.length - a.length).flat())];
const soferi = () => S.db.oameni.filter(o => o.rol === 'Șofer' && o.activ).map(o => o.nume);
const PASI = [['trimis', 'Trimisă de șantier'], ['preluat', 'Preluată de achiziții'], ['desemnat', 'Livrare stabilită'], ['pornit', 'Șoferul a pornit'], ['ridicat', 'Marfa ridicată de la furnizor'], ['livrat', 'Ajunsă la șantier'], ['confirmat', 'Recepție confirmată']];
const stare = c => c.t.retras ? 'retras' : [...PASI].reverse().find(p => c.t[p[0]])[0];
const peFurnizor = c => c.sofer === FURNIZORUL;
const pasiiLui = c => PASI.filter(p => !(peFurnizor(c) && ['pornit', 'ridicat'].includes(p[0])));
const incheiat = c => !!(c.t.retras || c.t.confirmat);
const urgent = c => c.termen === 'urgent' && !incheiat(c) && !c.t.livrat;
const intarziat = c => c.termen !== 'urgent' && !incheiat(c) && !c.t.livrat && c.termen < azi();
const TEXT = { trimis: 'Așteaptă achizițiile', preluat: 'În lucru la achiziții', desemnat: 'Livrare stabilită', pornit: 'Șofer în drum spre furnizor', ridicat: 'În drum spre șantier', livrat: 'De confirmat recepția', confirmat: 'Încheiată', retras: 'Anulată' };
const textStare = c => c.t.confirmat || c.t.retras || !c.primit ? TEXT[stare(c)] : 'Parțial: ' + nr(c.primit) + ' din ' + nr(c.cant) + ' ' + c.um;
const zi = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
const ora = t => { const d = new Date(t), h = doi(d.getHours()) + ':' + doi(d.getMinutes()); return ziua(d) === azi() ? h : doi(d.getDate()) + '.' + doi(d.getMonth() + 1) + ', ' + h; };
const termen = c => c.termen === 'urgent' ? 'Urgent' : c.termen === azi() ? 'Azi' : c.termen === peste(1) ? 'Mâine' : zi(c.termen);

const IC = { comenzi: '<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>', curse: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>', registre: '<path d="M4 5h7v15H4zM13 5h7v15h-7zM6.500 9h2M15.500 9h2"/>', rezumat: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>', angajati: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>', eu: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', noua: '<path d="M12 5v14M5 12h14"/>', asistent: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', poza: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', inapoi: '<path d="M15 5l-7 7 7 7"/>', spre: '<path d="M9 5l7 7-7 7"/>' };
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const FILE = { Responsabil: [['comenzi', 'Comenzi'], ['noua', 'Comandă'], ['asistent', 'Asistent'], ['registre', 'Registre'], ['rezumat', 'Rezumat']], 'Achiziții': [['comenzi', 'Comenzi'], ['registre', 'Registre'], ['rezumat', 'Rezumat']], 'Șofer': [['comenzi', 'Curse'], ['asistent', 'Asistent']], Conducere: [['rezumat', 'Rezumat'], ['comenzi', 'Comenzi'], ['registre', 'Registre']], Administrator: [['angajati', 'Angajați'], ['rezumat', 'Rezumat'], ['comenzi', 'Comenzi'], ['registre', 'Registre']] };

const ruta = () => { const h = location.hash.slice(1), i = h.indexOf('-'); const a = i < 0 ? h : h.slice(0, i), b = i < 0 ? '' : h.slice(i + 1);
  const baza = { comanda: 'comenzi', beton: 'comenzi', registru: 'registre', adauga: 'registre', angajat: 'angajati' }[a] || a;
  if (a === 'fisa') return { ec: a, arg: '', baza: a };
  if (!FILE[om().rol].some(f => f[0] === baza)) return { ec: FILE[om().rol][0][0], arg: '', baza: FILE[om().rol][0][0] };
  return { ec: a, arg: b, baza }; };
const mergi = h => { if (location.hash === '#' + h) arata(); else location.hash = h; };

const vad = c => om().rol === 'Șofer' ? c.sofer === om().nume : om().santiere.includes(c.santier);
// De cine depinde pasul următor
const asteapta = c => { const s = stare(c), r = om().rol;
  if (r === 'Achiziții') return ['trimis', 'preluat'].includes(s);
  if (r === 'Șofer') return ['desemnat', 'pornit', 'ridicat'].includes(s);
  if (r === 'Responsabil') return s === 'livrat';
  return false; };

let tMesaj;
// ---------- Serverul
let LUCRU = 0, FARA_NET = false;
class Eroare extends Error {}
async function cere(ce, d = {}, id = '', semnal) {
  let x;
  try {
    const q = await fetch(SERVER, { method: 'POST', body: JSON.stringify({ ce, d, id, t: S.t, v: S.db ? S.db.v : '', vr: S.db ? S.db.vr : '' }), redirect: 'follow', signal: semnal || (AbortSignal.timeout ? AbortSignal.timeout(90000) : undefined) });
    x = await q.json();
  } catch (e) { if (semnal && semnal.aborted) throw e; FARA_NET = true; throw new Eroare('Nu este legătură cu serverul. Verificați internetul și încercați din nou. Ce ați completat a rămas.'); }
  FARA_NET = false;
  if (x.iesit && S.t) { iesi(); throw new Eroare(x.eroare); }
  if (x.eroare) throw new Eroare(x.eroare);
  return x;
}
const iesi = () => { altul(); Object.assign(S, { t: '', cine: 0, db: null, ciorne: {}, santier: '', cauta: '' }); poze.clear(); arata(); scrollTo(0, 0); };
const primeste = x => { if (!x.v) return; S.db = { ...x, vr: x.vr || S.db.vr, registre: x.registre || S.db.registre }; S.cine = x.cine; if (S.santier && !om().santiere.includes(S.santier)) S.santier = ''; };
// Aceeași faptă retrimisă după o eroare de semnal poartă același număr, ca serverul să n-o facă de două ori
const numere = new Map();
async function trimite(ce, d = {}) {
  if (LUCRU) return null;
  const k = ce + JSON.stringify(d); if (!numere.has(k)) numere.set(k, crypto.randomUUID());
  LUCRU++; document.body.classList.add('lucru'); $('mesaj').textContent = 'Se trimite…'; clearTimeout(tMesaj);
  try { const x = await cere(ce, d, numere.get(k)); numere.delete(k); primeste(x); $('mesaj').textContent = ''; return x; }
  catch (e) { if (!(e instanceof Eroare)) { console.error(e); e = new Eroare('Ceva nu a mers. Încercați din nou.'); } else if (!FARA_NET) numere.delete(k); spune(e.message, 9000); if (S.t && !FARA_NET) improspateaza(true); return null; }
  finally { LUCRU--; document.body.classList.remove('lucru'); }
}
let citesc = false;
async function improspateaza(tare) {
  if (!S.t || citesc || (LUCRU && !tare) || document.hidden) return;
  citesc = true; const cine = S.t, era = FARA_NET;
  try { const x = await cere('citeste'); if (S.t === cine && !LUCRU && !x.neschimbat) { primeste(x); if (!scriu()) arata(); else deDesenat = true; } else if (era) semn(); }
  catch (e) { if (S.t) semn(); else spune(e.message, 9000); } finally { citesc = false; }
}
let deDesenat = false;
const scriu = () => { const a = document.activeElement; return a && ['SELECT', 'INPUT', 'TEXTAREA'].includes(a.tagName) && app.contains(a); };
const semn = () => { const x = $('fara-net'); if (x) x.hidden = !FARA_NET; };
setInterval(() => improspateaza(), 25000);
document.addEventListener('visibilitychange', () => improspateaza());
addEventListener('online', () => improspateaza());
addEventListener('focusout', () => setTimeout(() => { if (deDesenat && !scriu() && !LUCRU) { deDesenat = false; arata(); } }, 200));
const poze = new Map();

const spune = (t, ms = 4500) => { $('mesaj').textContent = t; clearTimeout(tMesaj); tMesaj = setTimeout(() => { $('mesaj').textContent = ''; }, ms); };

// ---------- Bucăți de ecran
const cuMasina = n => { const o = S.db.oameni.find(x => x.nume === n && x.rol === 'Șofer'); return o && o.auto ? n + ' (' + o.auto + ')' : n; };
const optiuni = (l, ales, gol, text = x => x) => (gol ? `<option value="">${gol}</option>` : '') + l.map(x => `<option value="${esc(x)}"${x === ales ? ' selected' : ''}>${esc(text(x))}</option>`).join('');
const randComanda = (c, ales) => `<li><a class="rand${urgent(c) ? ' urg' : ''}${ales === c.cod ? ' ales' : ''}${c.t.confirmat ? ' gata' : ''}" href="#comanda-${esc(c.cod)}"${ales === c.cod ? ' aria-current="true"' : ''}>
<div class="cap"><h3>${esc(c.material)}</h3><strong>${nr(c.cant)} ${esc(c.um)}</strong></div><p>${esc(c.santier)}, ${esc(c.bloc)}</p>
<div class="jos"><b>${esc(textStare(c))}</b><span class="${intarziat(c) ? 'tarziu' : ''}">${incheiat(c) ? ora(c.t.confirmat || c.t.retras) : intarziat(c) ? 'Întârziată, ' + zi(c.termen) : termen(c)}</span></div>
<div class="pasi" aria-hidden="true">${pasiiLui(c).map(p => `<i${c.t[p[0]] ? ' class="da"' : ''}></i>`).join('')}</div></a></li>`;
const alegeSantier = (toate = true) => om().santiere.length > 1 ? `<select id="f-santier" aria-label="Șantier">${toate ? `<option value="">${om().rol !== 'Responsabil' ? 'Toate șantierele' : 'Șantierele mele'}</option>` : ''}${optiuni(om().santiere, S.santier)}</select>` : '';

function lista(ales) {
  if (S.filtru === 'beton' && areBeton()) return listaBeton(ales);
  const q = S.cauta.trim().toLowerCase(), sofer = om().rol === 'Șofer';
  let l = S.db.comenzi.filter(vad).filter(c => (S.filtru === 'incheiate') === (incheiat(c) || (sofer && !!c.t.livrat)));
  if (!sofer && S.santier) l = l.filter(c => c.santier === S.santier);
  if (q) l = l.filter(c => [c.material, c.furnizor, c.bloc, c.santier, c.sofer, c.cod].join(' ').toLowerCase().includes(q));
  const cheie = c => (urgent(c) ? '0' : '1') + (c.termen === 'urgent' ? '' : c.termen) + c.t.trimis;
  l.sort((a, b) => S.filtru === 'incheiate' ? (b.t.confirmat || b.t.retras || b.t.livrat) - (a.t.confirmat || a.t.retras || a.t.livrat) : cheie(a) < cheie(b) ? -1 : 1);
  const g = S.filtru === 'incheiate' || sofer ? [['', l]] : [[{ 'Achiziții': 'De rezolvat de achiziții', Responsabil: 'De confirmat pe șantier' }[om().rol], l.filter(asteapta)], ['În curs', l.filter(c => !asteapta(c))]];
  const plin = g.filter(x => x[1].length);
  return `<div class="unelte">${sofer ? '' : `${alegeSantier()}<input id="f-cauta" type="search" aria-label="Caută" placeholder="Caută material, furnizor, șofer" value="${esc(S.cauta)}">`}
${filtre()}</div>
<div id="randuri">${plin.length ? plin.map(x => (x[0] ? `<h2>${x[0]} (${x[1].length})</h2>` : '') + `<ul class="lista">${x[1].map(c => randComanda(c, ales)).join('')}</ul>`).join('') : `<p class="gol">${q || S.santier ? 'Nimic la această căutare.' : sofer ? 'Nu aveți curse aici. Când vi se dă o comandă, apare singură.' : 'Nicio comandă aici.'}</p>`}</div>`;
}

let sigur = '';
const buton = (c, ce, t, clasa = 'cta') => `<button class="${clasa}${sigur === ce + c.cod ? ' sigur' : ''}" data-ce="${ce}" data-cod="${esc(c.cod)}">${sigur === ce + c.cod ? 'Apăsați încă o dată pentru confirmare' : t}</button>`;
const V = (id, implicit = '') => S.ciorne[id] ?? implicit;

const dePrimit = c => !incheiat(c) && (!!c.t.livrat || (peFurnizor(c) && stare(c) === 'desemnat') || c.primit > 0);
// Ce a pregătit asistentul: explicația de pe fiecare ecran și poza care se salvează odată cu pasul confirmat
let NOTE = {}, POZE = {};
const ajutor = loc => NOTE[loc] ? `<p class="ajutor">${ic('asistent')}<span>${esc(NOTE[loc])}</span></p>` : '';
const pozaPusa = c => POZE[c.cod] && POZE[c.cod].poza ? `<img class="poza" src="${esc(POZE[c.cod].poza)}" alt="Poza trimisă asistentului"><button type="button" class="sterge" data-farapoza="${esc(c.cod)}">Nu salva această poză</button>` : '';
const cuAviz = (c, a) => { c.aviz = [...new Set([...String(c.aviz || '').split(', '), a].filter(Boolean))].join(', '); };

function comanda(c) {
  const s = stare(c), r = om().rol, rand = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : '';
  let jos = '';
  if (r === 'Achiziții' && s === 'trimis') jos = buton(c, 'preia', 'Iau în lucru', 'cta mare');
  if (r === 'Achiziții' && ['preluat', 'desemnat', 'pornit'].includes(s)) { const i = 'd-' + c.cod;
    const f = `<form id="f-desemneaza" data-cod="${esc(c.cod)}"><label for="${i}-furnizor">Furnizor</label><input id="${i}-furnizor" name="furnizor" list="l-furnizori" required maxlength="120" value="${esc(V(i + '-furnizor', c.furnizor))}"><datalist id="l-furnizori">${optiuni(S.db.furnizori)}</datalist>
<label for="${i}-sofer">Cine livrează</label><select id="${i}-sofer" name="sofer" required>${optiuni([...new Set([...soferi(), ...(c.sofer ? [c.sofer] : []), FURNIZORUL])], V(i + '-sofer', c.sofer), 'Alegeți', cuMasina)}</select>
<label for="${i}-nota">Mențiune pentru șofer</label><input id="${i}-nota" name="nota" maxlength="300" placeholder="adresa depozitului, telefon" value="${esc(V(i + '-nota', c.nota))}"><button class="cta">${s === 'preluat' ? 'Trimite comanda' : 'Salvează schimbarea'}</button></form>`;
    jos = `<section class="fisa"><h2>${s === 'preluat' ? 'Stabiliți livrarea' : 'Schimbați livrarea'}</h2>${f}</section>`; }
  if (r === 'Șofer') jos = { desemnat: buton(c, 'pornit', 'Iau comanda în lucru', 'cta mare'), pornit: buton(c, 'ridicat', 'Am ridicat marfa', 'cta mare'), ridicat: buton(c, 'livrat', 'Am livrat la șantier', 'cta mare') }[s] || '';
  if (r === 'Șofer' && jos && (NOTE['comanda-' + c.cod] || POZE[c.cod])) jos = `<section class="fisa">${ajutor('comanda-' + c.cod)}${jos}${pozaPusa(c)}</section>`;
  if (r === 'Responsabil' && dePrimit(c)) { const i = 'r-' + c.cod, rest = Math.round((c.cant - c.primit) * 1000) / 1000;
    jos = `<section class="fisa"><h2>Confirmați recepția</h2><form id="f-receptie" data-cod="${esc(c.cod)}">${ajutor('comanda-' + c.cod)}<div class="pereche"><div><label for="${i}-cant">Cantitate primită acum (${esc(c.um)})</label><input id="${i}-cant" name="cant" inputmode="decimal" required value="${esc(V(i + '-cant', String(rest).replace('.', ',')))}"></div>
<div><label for="${i}-aviz">Nr. aviz / factură</label><input id="${i}-aviz" name="aviz" maxlength="60" value="${esc(V(i + '-aviz'))}"></div></div>
${pozaPusa(c)}<label for="${i}-poza">${pozaPusa(c) ? 'Altă fotografie a avizului' : 'Fotografia avizului'}</label><input id="${i}-poza" name="poza" type="file" accept="image/*"><button class="cta">Confirm recepția</button></form></section>`; }
  if (r === 'Responsabil' && ['trimis', 'preluat', 'desemnat'].includes(s) && !c.primit) jos += buton(c, 'retras', 'Anulează comanda', 'doi rau');
  return `<article class="fisa">${c.termen === 'urgent' ? '<span class="steag">Urgent</span>' : ''}<h1>${esc(c.material)}</h1><p class="cant">${nr(c.cant)} ${esc(c.um)}</p>
<dl>${rand('Șantier', c.santier + ', ' + c.bloc)}${c.termen === 'urgent' ? '' : `<dt>Necesar până la</dt><dd class="${intarziat(c) ? 'tarziu' : ''}">${termen(c)}${intarziat(c) ? ', întârziată' : ''}</dd>`}${rand('Furnizor', c.furnizor)}${rand('Livrează', c.sofer)}${rand('Mențiune', c.nota)}${rand('Comandat de', c.de)}${rand('Primit', c.primit ? nr(c.primit) + ' din ' + nr(c.cant) + ' ' + c.um : '')}${rand('Aviz / factură', c.aviz)}</dl>
${Array.from({ length: c.poze || 0 }, (_, i) => poze.has(c.cod + i) ? `<img class="poza" src="${esc(poze.get(c.cod + i))}" alt="Fotografia ${i + 1}">` : `<button class="doi" data-poza="${i}" data-cod="${esc(c.cod)}">${c.poze > 1 ? 'Vezi fotografia ' + (i + 1) : 'Vezi fotografia'}</button>`).join('')}</article>${jos}
<section class="fisa"${jos ? ' style="margin-top:14px"' : ''}><h2>${esc(textStare(c))}</h2><ol class="drum">${pasiiLui(c).map(([k, t]) => `<li${c.t[k] ? ' class="da"' : ''}><span>${t}${(c.cine || {})[k] ? '<small>' + esc(c.cine[k]) + '</small>' : ''}</span>${c.t[k] ? `<time>${ora(c.t[k])}</time>` : ''}</li>`).join('')}${c.t.retras ? `<li class="da"><span>Anulată de șantier</span><time>${ora(c.t.retras)}</time></li>` : ''}</ol></section>`;
}

const linii = () => { try { return JSON.parse(V('n-linii', '')) } catch (e) { return [{ m: '', c: '', u: 'buc' }]; } };
function noua() {
  const L = linii(), u = V('n-urgent') === 'da', sa = V('n-santier', S.santier || om().santiere[0]);
  return `${taburi(false)}<form id="f-noua" class="fisa">${ajutor('noua')}<div class="pereche"><div><label for="n-santier">Șantier</label><select id="n-santier" required>${optiuni(om().santiere, sa, sa ? '' : 'Alegeți')}</select></div>
<div><label for="n-bloc">Bloc / Zonă</label><select id="n-bloc" required>${optiuni(blocuri(sa), V('n-bloc'), 'Alegeți')}</select></div></div>
<fieldset><legend>Necesar până la</legend><div class="seg"><button type="button" class="u" data-urgent="da" aria-pressed="${u}">Urgent</button><button type="button" data-urgent="" aria-pressed="${!u}">La o dată</button></div>
${u ? '' : `<input id="n-termen" type="date" aria-label="Data" required min="${azi()}" value="${esc(V('n-termen', peste(3)))}" style="margin-top:8px">`}</fieldset>
<fieldset><legend>Materiale</legend><datalist id="l-materiale">${optiuni(MATERIALE)}</datalist>${L.map((x, i) => `<div class="linie"><div><label for="n-m${i}">Material</label><input id="n-m${i}" data-l="${i}" data-k="m" list="l-materiale" required maxlength="150" value="${esc(x.m)}"></div>
<div><label for="n-c${i}">Cantitate</label><input id="n-c${i}" data-l="${i}" data-k="c" inputmode="decimal" required value="${esc(x.c)}"></div><div><label for="n-u${i}">U.M.</label><select id="n-u${i}" data-l="${i}" data-k="u" required>${optiuni(UM, x.u, x.u ? '' : 'Alegeți')}</select></div>${L.length > 1 ? `<button type="button" class="sterge" data-sterge="${i}">Scoate acest material</button>` : ''}</div>`).join('')}</fieldset>
<button type="button" class="doi" id="n-inca">Mai adaugă un material</button><button class="cta mare">Trimite la achiziții</button></form>`;
}

const alLui = id => S.db.registre[id].filter(r => om().santiere.includes(r.santier) && (!S.santier || r.santier === S.santier));
const cifre = t => t.map(x => `<div><strong>${nr(x[1])}</strong>${x[0]}</div>`).join('');
const registre = ales => `<div class="unelte">${alegeSantier()}</div><ul class="lista">${REGISTRE.map(g => { const l = alLui(g.id), t = g.total(l)[0]; return `<li><a class="rand legat${ales === g.id ? ' ales' : ''}" href="#registru-${g.id}"><span><h3>${g.nume}</h3><p>${nr(t[1])} ${t[0]}</p></span>${ic('spre')}</a></li>`; }).join('')}</ul>`;
function registru(g) {
  const l = alLui(g.id).sort((a, b) => a.data < b.data ? 1 : a.data > b.data ? -1 : b.id - a.id);
  return `<h1 class="doar">${g.nume}</h1><div class="cupa">${cifre(g.total(l))}</div>${om().rol === 'Responsabil' ? `<a class="cta" style="margin:0 0 16px" href="#adauga-${g.id}">Adaugă ${g.un}</a>` : ''}
${l.length ? `<ul class="lista">${l.map(r => `<li class="rand"><div class="cap"><h3>${esc(g.titlu(r))}</h3><strong>${esc(g.val(r))}</strong></div><p>${esc(g.sub(r))}</p><p>${esc(r.santier)}, ${zi(r.data)}${r.aviz ? ', aviz ' + esc(r.aviz) : ''}${r.nota ? '. ' + esc(r.nota) : ''}${r.scris ? '. Scris de ' + esc(r.scris) : ''}</p>${g.id === 'chei' && !r.restituit && om().rol === 'Responsabil' ? `<button class="doi" data-chei="${r.id}">Cheile au revenit azi</button>` : ''}</li>`).join('')}</ul>` : '<p class="gol">Niciun rând pentru acest șantier.</p>'}`;
}
function adauga(g) {
  const p = 'g-' + g.id + '-', sa = V(p + 'santier', S.santier || om().santiere[0]);
  return `<form id="f-registru" data-g="${g.id}" class="fisa"><h1 class="doar">${g.nume}: ${g.un} nouă</h1>${ajutor('adauga-' + g.id)}<div class="pereche"><div><label for="${p}santier">Șantier</label><select id="${p}santier" required>${optiuni(om().santiere, sa, sa ? '' : 'Alegeți')}</select></div>${g.campuri.map(([k, t, tip, l, ob]) => { const i = p + k, v = V(i, tip === 'date' && ob ? azi() : ''), a = `id="${i}" name="${k}"${ob ? ' required' : ''}`;
    return `<div><label for="${i}">${t}</label>${tip === 'lista' ? `<select ${a}>${optiuni(l === BLOCURI ? blocuri(sa) : l, v, 'Alegeți')}</select>` : `<input ${a} ${tip === 'date' ? 'type="date"' : tip === 'nr' ? 'inputmode="decimal"' : 'maxlength="200"'}${tip === 'sugestii' ? ` list="${i}-l"` : ''} value="${esc(v)}">${tip === 'sugestii' ? `<datalist id="${i}-l">${optiuni(l === FURNIZORI ? S.db.furnizori : l)}</datalist>` : ''}`}</div>`; }).join('')}</div><button class="cta mare">Salvează</button></form>`;
}

function rezumat() {
  const l = S.db.comenzi.filter(c => om().santiere.includes(c.santier) && (!S.santier || c.santier === S.santier)), d = l.filter(c => !incheiat(c));
  const u = d.filter(urgent).length, reg = id => REGISTRE.find(g => g.id === id).total(alLui(id)), ut = reg('utilaje');
  const pe = om().santiere.filter(s => !S.santier || s === S.santier).map(s => { const x = d.filter(c => c.santier === s); return [s, x.length, x.filter(c => urgent(c) || intarziat(c)).length]; }), max = Math.max(1, ...pe.map(x => x[1]));
  return `<div class="unelte">${alegeSantier()}</div><h2>Comenzi</h2><div class="cupa"><div${u ? ' class="rosu"' : ''}><strong>${u}</strong>urgente nelivrate</div><div><strong class="${d.some(intarziat) ? 'tarziu' : ''}">${d.filter(intarziat).length}</strong>întârziate</div><div><strong>${d.length}</strong>deschise în total</div><div><strong>${d.filter(c => c.t.livrat).length}</strong>de confirmat pe șantier</div></div>
<section class="fisa" style="margin-bottom:22px"><h2>Comenzi deschise pe șantiere</h2><ul class="bari">${pe.map(([s, n, r]) => `<li><div><span>${esc(s)}</span><span>${n}${r ? `, din care ${r} ${r === 1 ? 'urgentă sau întârziată' : 'urgente sau întârziate'}` : ''}</span></div><i><u class="r" style="width:${r / max * 100}%"></u><u style="width:${(n - r) / max * 100}%"></u></i></li>`).join('')}</ul></section>
<h2>Din registre</h2><div class="cupa">${cifre([['m³ de beton livrați', reg('beton')[0][1]], ['tone de armătură livrate', reg('armatura')[0][1]], ['paleți pe șantier', reg('paleti')[0][1]], ['utilaje SCI pe șantier', ut[0][1]], ['utilaje defecte sau în reparație', ut[1][1]], ['predări de chei nerestituite', reg('chei')[0][1]]])}</div>
`;
}

// ---------- Betonul: comanda pleacă în grupul furnizorului
const CLASE = REGISTRE.find(g => g.id === 'beton').campuri.find(c => c[0] === 'clasa')[3];
const clase = () => S.db.betonNou ? CLASE_BETON : CLASE;
const contactul = ult => { const o = om(); return o.telefon ? o.nume + ', ' + String(o.telefon).trim().replace(/^373(?=\d{8}$)/, '+373') : ult ? ult.contact : o.nume + ', '; };
const areBeton = () => !!S.db.beton;
const TEXTB = { netrimisa: 'Nu a ajuns în grup', trimisa: 'Așteaptă confirmarea furnizorului', confirmata: 'Confirmată de furnizor', refuzata: 'Furnizorul nu poate livra', anulata: 'Anulată', livrata: 'Livrată' };
const gataB = o => ['anulata', 'livrata'].includes(o.stare);
const deScris = o => ['trimisa', 'confirmata'].includes(o.stare) && o.data <= azi();
const asteaptaB = o => ['netrimisa', 'refuzata'].includes(o.stare) || (om().rol === 'Responsabil' && o.stare === 'confirmata' && o.data < azi()) || (o.stare === 'trimisa' && o.data <= peste(1));
const m3 = o => nr(totalBeton(o.linii)) + ' m³';
const cand = o => (o.data === azi() ? 'Azi' : o.data === peste(1) ? 'Mâine' : zi(o.data)) + ', ' + o.ora;
const filtre = () => { const sofer = om().rol === 'Șofer'; return `<div class="seg">${[['active', sofer ? 'De făcut' : 'Active'], ['incheiate', sofer ? 'Livrate' : 'Încheiate'], ...(areBeton() ? [['beton', 'Beton']] : [])].map(f => `<button data-f="${f[0]}" aria-pressed="${S.filtru === f[0]}">${f[1]}</button>`).join('')}</div>`; };
const randBeton = (o, ales) => `<li><a class="rand${o.stare === 'refuzata' ? ' urg' : ''}${ales === o.cod ? ' ales' : ''}${gataB(o) ? ' gata' : ''}" href="#beton-${esc(o.cod)}"${ales === o.cod ? ' aria-current="true"' : ''}><div class="cap"><h3>${esc(o.element)}</h3><strong>${m3(o)}</strong></div><p>${esc(o.santier)}${o.bloc ? ', ' + esc(o.bloc) : ''}</p><div class="jos"><b>${TEXTB[o.stare]}</b><span>${cand(o)}</span></div></a></li>`;
function listaBeton(ales) {
  const l = S.db.beton.filter(o => !S.santier || o.santier === S.santier), k = o => o.data + o.ora, d = l.filter(o => !gataB(o)).sort((a, b) => k(a) < k(b) ? -1 : 1), g = l.filter(gataB).sort((a, b) => k(a) < k(b) ? 1 : -1);
  return `<div class="unelte">${alegeSantier()}${filtre()}</div>${om().rol === 'Responsabil' ? '<a class="cta" style="margin:0 0 16px" href="#noua-beton">Comandă beton</a>' : ''}<div id="randuri">${[['Urmează', d], ['Încheiate', g]].filter(x => x[1].length).map(x => `<h2>${x[0]} (${x[1].length})</h2><ul class="lista">${x[1].map(o => randBeton(o, ales)).join('')}</ul>`).join('') || '<p class="gol">Nicio comandă de beton aici.</p>'}</div>`;
}
function beton(o) {
  const rand = (t, v) => v ? `<dt>${t}</dt><dd>${esc(v)}</dd>` : '', r = om().rol === 'Responsabil', i = 'bp-' + o.cod, sig = sigur === 'bAnul' + o.cod;
  let jos = '';
  if (r && o.stare === 'netrimisa') jos += `<button class="cta mare" data-biar="${esc(o.cod)}">Trimite din nou</button>`;
  if (r && deScris(o)) jos += `<section class="fisa"><h2>Cât s-a livrat</h2><form id="f-bprimit" data-b="${esc(o.cod)}">${o.linii.map((l, k) => `<label for="${i}-${k}">${esc(l.clasa)}${l.nota ? ', ' + esc(l.nota) : ''} (m³)</label><input id="${i}-${k}" inputmode="decimal" required value="${esc(V(i + '-' + k, String(l.livrat ?? l.cant).replace('.', ',')))}"${l.livrat !== undefined ? ' disabled' : ''}>`).join('')}<label for="${i}-aviz">Nr. aviz</label><input id="${i}-aviz" maxlength="60" value="${esc(V(i + '-aviz'))}"><button class="cta">Trece în registrul de beton</button></form></section>`;
  if (r && S.db.betonNou && !gataB(o) && o.data >= azi() && !o.linii.some(l => l.livrat !== undefined)) jos += `<button class="doi" data-bmod="${esc(o.cod)}">Modifică comanda</button>`;
  if (r) jos += `<button class="doi" data-bfel="${esc(o.cod)}">Comandă la fel</button>`;
  if (r && !gataB(o)) jos += `<button class="${sig ? 'cta sigur' : 'doi rau'}" data-banul="${esc(o.cod)}">${sig ? 'Apăsați încă o dată pentru confirmare' : 'Anulează comanda'}</button>`;
  const pas = (t, cine, c) => `<li${c ? ' class="da"' : ''}><span>${t}${cine ? '<small>' + esc(cine) + '</small>' : ''}</span>${c ? `<time>${ora(c)}</time>` : ''}</li>`;
  return `<article class="fisa"><h1>${esc(o.element)}</h1><p class="cant">${m3(o)}</p><dl>${rand('Când', cand(o))}${rand('Șantier', o.santier + (o.bloc ? ', ' + o.bloc : ''))}${o.linii.map(l => rand(l.clasa, nr(l.cant) + ' m³' + (l.nota ? ', ' + l.nota : '') + (l.livrat !== undefined ? ', livrat ' + nr(l.livrat) + ' m³' : ''))).join('')}${rand('Turnare', o.turnare === 'pompa' ? 'Cu pompa' + (o.pompa ? ', ' + nr(numar(o.pompa)) + ' m' : '') : 'Din jgheab')}${rand('Servicii pompare', o.pompare)}${rand('Tasare con', o.tasare)}${rand('Anti-îngheț', o.inghet && o.inghet + ' °C')}${rand('Mențiune', o.nota)}${rand('Contact', o.contact)}${rand('Aviz', o.aviz)}</dl></article>
${jos}<section class="fisa" style="margin-top:14px"><h2>${TEXTB[o.stare]}</h2><ol class="drum">${pas(o.tModificat ? 'Modificată și trimisă din nou în grup' : 'Trimisă în grup', o.de, o.tTrimis)}${o.raspuns ? pas(o.raspuns === 'da' ? 'Confirmată de furnizor' : 'Furnizorul nu poate livra', o.raspunsDe, o.tRaspuns) : gataB(o) ? '' : pas('Confirmată de furnizor')}${o.tAnulat ? pas('Anulată', o.anulatDe, o.tAnulat) : pas('Livrată și trecută în registru', '', o.tLivrat)}</ol></section>`;
}
const taburi = b => areBeton() ? `<div class="seg" style="margin-bottom:14px"><button data-mergi="noua" aria-pressed="${!b}">Materiale</button><button data-mergi="noua-beton" aria-pressed="${b}">Beton</button></div>` : '';
const liniiB = () => { try { return JSON.parse(V('b-linii', '')); } catch (e) { return [{ cant: '', clasa: '', nota: '' }]; } };
let VEZI = false;
// Comanda care se modifică acum, dacă mai poate fi modificată
const MOD = () => { const c = S.ciorne['b-mod']; return c && S.db.beton.find(o => o.cod === c && !gataB(o)); };
// Betonul scris la materiale, de om sau de asistent, se mută în comanda de beton, ca să ajungă la furnizor
const eBeton = l => /^\s*beton(?!\p{L})/iu.test(l.m) && !/celular/i.test(l.m) && /\bC\s?\d+\/\d+|m³/i.test(l.m + ' ' + l.u) && (!l.u || l.u === 'm³');
function inBeton(L, sa, bloc, termen) {
  const b = L.filter(eBeton), rest = L.filter(l => !eBeton(l) && (l.m || l.c));
  if (!areBeton() || !b.length) return false;
  uita('b-'); const t = b.map(l => l.m).join('\n'), ia = r => ((t.match(r) || [])[1] || '').trim(), pune = (k, v) => { if (v) S.ciorne['b-' + k] = v; };
  pune('santier', sa); pune('bloc', bloc); pune('data', termen === 'urgent' ? azi() : termen);
  pune('element', ia(/element(?:ul)?(?: de)? betona(?:re|t)\s*:?\s*(.+?)(?=[,.;]?\s*(?:tras|tasar|plastic|pomp|con\s*\d)|\n|$)/i).replace(/[,.;\s]+$/, ''));
  pune('tasare', ia(/(?:con|plasticitatea?)\s*:?\s*(\d+(?:\s*-\s*\d+)?)/i));
  if (/pomp/i.test(t)) { pune('turnare', 'pompa'); pune('pompa', ia(/pomp\S*\s*:?\s*(?:de\s*)?(\d+(?:[.,]\d+)?)/i)); }
  S.ciorne['b-linii'] = JSON.stringify(b.map(l => { const k = (l.m.match(/\bC\s?(\d+\/\d+)/i) || [])[1], c = clase().find(x => x === 'C' + k) || (/prundi/i.test(l.m) ? clase().find(x => x === 'C' + k + ' pe prundiș') : /simplu/i.test(l.m) ? clase().find(x => x === 'C' + k + ' simplu') : ''); return { cant: l.c, clasa: c || '', nota: k ? l.m.split(k)[1].split(/[,.;]|\bpomp|\belement/i)[0].replace(clase() === CLASE_BETON ? /(pe\s+)?prundi[sșş]|simplu/i : '', '').trim().slice(0, 100) : '' }; }));
  if (rest.length) S.ciorne['n-linii'] = JSON.stringify(rest); else uita('n-'); delete NOTE.noua;
  NOTE['noua-beton'] = 'Betonul se comandă aici, ca să ajungă în grupul furnizorului. Verificați ce s-a completat.' + (rest.length ? ' Celelalte materiale au rămas la „Materiale”, netrimise.' : '');
  VEZI = false; mergi('noua-beton'); return true;
}
const comandaB = () => { const v = (k, x = '') => String(V('b-' + k, x)).trim(), sa = v('santier', S.santier || om().santiere[0]), loc = S.db.locuri[sa] || ['', ''], p = v('turnare') === 'pompa', ult = S.db.beton.filter(o => o.santier === sa && o.de === om().nume).at(-1);
  return { santier: sa, bloc: v('bloc'), data: v('data', peste(1)), ora: v('ora', '08:00'), element: v('element'), linii: liniiB(), turnare: p ? 'pompa' : 'jgheab', pompa: p ? v('pompa') : '', pompare: p ? v('pompare') : '', tasare: v('tasare'), inghet: v('inghet'), contact: v('contact', contactul(ult)), nota: v('nota'), companie: v('companie', loc[0]), locatie: v('locatie', loc[1]) }; };
const deTrimis = () => { const o = comandaB(); return { ...o, pompa: numar(o.pompa) || '', linii: o.linii.map(l => ({ cant: numar(l.cant), clasa: l.clasa, nota: l.nota.trim() })) }; };
function nouaBeton() {
  if (S.ciorne['b-mod'] && !MOD()) { uita('b-'); VEZI = false; } // comanda s-a încheiat între timp
  const o = comandaB(), camp = (k, t, a = '', x = '') => `<div><label for="b-${k}">${t}</label><input id="b-${k}" value="${esc(o[k])}" ${a}>${x}</div>`;
  if (VEZI) return `${MOD() ? '' : taburi(true)}<section class="fisa"><h2>Așa apare în grupul furnizorului</h2><pre class="mesaj">${esc((MOD() && MOD().tTrimis ? '✏️ COMANDĂ MODIFICATĂ\n' + (schimbariBeton(MOD(), deTrimis()).join('\n') || 'Nu ați schimbat nimic.') + '\n\n' : '') + mesajBeton({ ...deTrimis(), cod: MOD() ? MOD().cod : '' }))}</pre></section><button class="cta mare" id="b-trimite">Trimite în grup</button><button class="doi" id="b-inapoi">Modifică</button>`;
  return `${MOD() ? `<div class="ajutor"><span>Modificați comanda ${esc(MOD().cod)}. Furnizorul primește un mesaj nou și confirmă din nou.</span></div><button type="button" class="doi" data-brenunt="1" style="margin:0 0 14px">Renunță la modificare</button>` : taburi(true)}<form id="f-beton" class="fisa">${ajutor('noua-beton')}<div class="pereche"><div><label for="b-santier">Șantier</label><select id="b-santier" required>${optiuni(MOD() ? [MOD().santier] : om().santiere, o.santier)}</select></div><div><label for="b-bloc">Bloc / Zonă</label><select id="b-bloc">${optiuni(blocuri(o.santier), o.bloc, 'Fără bloc')}</select></div>
${camp('data', 'Data turnării', `type="date" required min="${azi()}"`)}${camp('ora', 'Ora', 'type="time" required')}</div>${camp('element', 'Ce se toarnă', 'required maxlength="150" placeholder="fundație, scară −0,100 … +2,900"')}
<fieldset><legend>Beton</legend>${o.linii.map((x, i) => `<div class="linie bet"><div><label for="b-c${i}">Cantitate (m³)</label><input id="b-c${i}" data-bl="${i}" data-k="cant" inputmode="decimal" required value="${esc(x.cant)}"></div><div><label for="b-k${i}">Clasa</label><select id="b-k${i}" data-bl="${i}" data-k="clasa" required>${optiuni(clase(), x.clasa, 'Alegeți')}</select></div><div><label for="b-n${i}">Precizări</label><input id="b-n${i}" data-bl="${i}" data-k="nota" maxlength="100" placeholder="elicopterizare" value="${esc(x.nota)}"></div>${o.linii.length > 1 ? `<button type="button" class="sterge" data-bsterge="${i}">Scoate acest beton</button>` : ''}</div>`).join('')}</fieldset>${o.linii.length < 8 ? '<button type="button" class="doi" id="b-inca">Mai adaugă un beton</button>' : ''}
<fieldset><legend>Turnare</legend><div class="seg"><button type="button" data-turnare="jgheab" aria-pressed="${o.turnare !== 'pompa'}">Din jgheab</button><button type="button" data-turnare="pompa" aria-pressed="${o.turnare === 'pompa'}">Cu pompa</button></div>${o.turnare === 'pompa' ? `<div class="pereche">${camp('pompa', 'Lungimea pompei (m)', 'inputmode="decimal"')}${camp('pompare', 'Servicii pompare', 'maxlength="80" placeholder="cine pompează"')}</div>` : ''}</fieldset>
<div class="pereche">${camp('tasare', 'Tasare con (plasticitate)', 'maxlength="30" placeholder="18 sau 8-10"')}<div><label for="b-inghet">Plastifiant anti-îngheț</label><select id="b-inghet">${optiuni(['-5', '-10', '-15'], o.inghet, 'Fără', x => 'până la ' + x + ' °C')}</select></div></div>
${camp('contact', 'Telefon și persoana de contact', 'required maxlength="120"')}${camp('nota', 'Mențiune', 'maxlength="300" placeholder="interval? (dacă este necesar)"')}<div class="pereche">${camp('companie', 'Compania', 'required maxlength="80"')}${camp('locatie', 'Locația', 'required maxlength="150"')}</div><button class="cta mare">Vezi mesajul</button></form>`;
}
async function apasaBeton(b) {
  const d = b.dataset, L = () => liniiB(), pune = l => { S.ciorne['b-linii'] = JSON.stringify(l); };
  if (d.turnare) { S.ciorne['b-turnare'] = d.turnare; arata(); return true; }
  if (d.bsterge) { const l = L(); l.splice(+d.bsterge, 1); pune(l); arata(); return true; }
  if (b.id === 'b-inca') { const l = L(); l.push({ cant: '', clasa: '', nota: '' }); pune(l); arata(); $('b-c' + (l.length - 1)).focus(); return true; }
  if (b.id === 'b-inapoi') { VEZI = false; arata(); return true; }
  if (b.id === 'b-trimite') { const m = S.ciorne['b-mod'], x = await trimite(m ? 'betonSchimbat' : 'beton', m ? { ...deTrimis(), cod: m } : deTrimis()); if (x) { uita('b-'); delete NOTE['noua-beton']; VEZI = false; S.filtru = 'beton'; S.santier = ''; spune(x.spune || 'Comanda este în grup. Vă anunțăm când răspunde furnizorul.', 9000); mergi('beton-' + (m || x.cod)); } return true; }
  if (d.biar) { if (await trimite('betonIar', { cod: d.biar })) spune('Comanda este în grup.'); arata(); return true; }
  if (d.brenunt) { const c = S.ciorne['b-mod']; uita('b-'); VEZI = false; mergi('beton-' + c); return true; }
  if (d.bfel || d.bmod) { const o = S.db.beton.find(x => x.cod === (d.bfel || d.bmod)); uita('b-'); delete NOTE['noua-beton']; for (const k of ['santier', 'bloc', 'ora', 'element', 'turnare', 'pompa', 'pompare', 'tasare', 'inghet', 'contact', 'nota', 'companie', 'locatie']) S.ciorne['b-' + k] = String(o[k] ?? ''); if (d.bmod) S.ciorne['b-mod'] = o.cod; S.ciorne['b-data'] = d.bmod || o.data > azi() ? o.data : peste(1); pune(o.linii.map(l => ({ cant: String(l.cant).replace('.', ','), clasa: l.clasa, nota: l.nota }))); VEZI = false; mergi('noua-beton'); return true; }
  if (d.banul) { const k = 'bAnul' + d.banul; if (sigur !== k) { sigur = k; arata(); setTimeout(() => { if (sigur === k) { sigur = ''; arata(); } }, 5000); return true; } sigur = ''; if (await trimite('betonAnulat', { cod: d.banul })) spune('Comanda este anulată. Furnizorul este anunțat în grup.'); arata(); return true; }
  return false;
}
async function trimiteBeton(f) {
  if (f.id === 'f-beton') { for (let i = 0; i < liniiB().length; i++) if (!cereNumar($('b-c' + i))) return; const t = $('b-contact'); if (!/\d{6}/.test(t.value.replace(/[\s-]/g, ''))) { t.setCustomValidity('Scrieți un număr de telefon.'); t.reportValidity(); return; } if ($('b-pompa') && $('b-pompa').value.trim() && !cereNumar($('b-pompa'))) return; VEZI = true; arata(); document.querySelector('.corp>*').scrollTop = 0; document.querySelector('.corp').scrollTop = 0; return; }
  const o = S.db.beton.find(x => x.cod === f.dataset.b), i = 'bp-' + o.cod, cant = [];
  for (let k = 0; k < o.linii.length; k++) { const x = $(i + '-' + k), zero = /^0([.,]0+)?$/.test(x.value.trim()); if (!zero && !cereNumar(x)) return; cant.push(zero ? 0 : numar(x.value)); }
  if (await trimite('betonPrimit', { cod: o.cod, cant, aviz: $(i + '-aviz').value.trim() })) { uita(i + '-'); spune('Trecut în registrul de beton.'); }
  arata();
}

// ---------- Intrare, fișa postului, angajați
let ALEGE = null;
const intrare = () => `<main class="intrare"><div class="marca"><svg viewBox="0 0 200 120" aria-hidden="true"><path d="M20 112V34h60v78M34 50h12M54 50h12M34 68h12M54 68h12M34 86h12M54 86h12M106 112V10M100 112h14M92 22h92M106 10l-14 12M106 10l64 12M162 22v32M152 54h20v16h-20zM6 112h188"/></svg><h1>Achiziții SCI</h1><p>Comenzi, livrări și registre pentru toate șantierele</p></div>
<div class="usa">${ALEGE ? `<form id="f-parola"><h2>${esc(ALEGE.nume || 'Parolă nouă')}</h2><p class="nota">Alegeți parola dumneavoastră, de cel puțin 8 caractere. Nu o spuneți nimănui.</p><input type="email" autocomplete="username" value="${esc(ALEGE.login)}" hidden><label for="p-noua">Parola nouă</label><input id="p-noua" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><label for="p-iar">Încă o dată</label><input id="p-iar" type="password" autocomplete="new-password" required><p id="i-gresit" role="alert"></p><button class="cta mare">Salvează și intră</button><button type="button" class="doi" id="p-inapoi">Înapoi</button></form>`
  : `<form id="f-intrare"><label for="i-login">Poșta electronică</label><input id="i-login" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(V('i-login'))}"><label for="i-parola">Parolă</label><input id="i-parola" type="password" autocomplete="current-password" required><p id="i-gresit" role="alert"></p><button class="cta mare">Intră</button></form><p class="nota">Prima dată intrați cu codul primit de la administrator, scris la parolă. Dacă ați uitat parola, cereți-i un cod nou.</p>`}</div></main>`;
const fisa = o => { const R = ROLURI[o.rol]; return `<article class="fisa"><h2>Fișa postului</h2><h1 style="margin-top:8px">${esc(o.nume)}</h1><p class="functie">${esc(o.functie)}</p>
<dl><dt>E-mail</dt><dd>${esc(o.login)}</dd><dt>Telefon</dt><dd>${esc(o.telefon || 'necompletat')}</dd>${o.auto ? `<dt>Automobil</dt><dd>${esc(o.auto)}</dd>` : ''}${o.rol === 'Șofer' ? '' : `<dt>Șantiere</dt><dd>${o.rol !== 'Responsabil' && o.santiere.length === toateSantierele().length ? 'Toate' : esc(o.santiere.join(', '))}</dd>`}<dt>Cont</dt><dd>${o.activ ? 'Activ' : 'Închis'}</dd></dl>
<h2 class="spatiu">Atribuții</h2><ul class="atr">${o.atributii.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2 class="spatiu">Acces în aplicație</h2><dl><dt>Vede</dt><dd>${R.vede}</dd><dt>Nu vede</dt><dd>${R.nu}</dd></dl></article>`; };
const CODURI = {};
const angajati = ales => `<a class="cta" style="margin:0 0 16px" href="#angajat-nou">Adaugă angajat</a><ul class="lista">${S.db.oameni.map(o => `<li><a class="rand legat${ales === String(o.id) ? ' ales' : ''}" href="#angajat-${o.id}"><span><h3>${esc(o.nume)}</h3><p>${esc(o.functie)}${o.activ ? '' : ', cont închis'}</p></span>${ic('spre')}</a></li>`).join('')}</ul>`;
function angajat(o) {
  const p = 'o-' + (o ? o.id : 'nou') + '-', v = (k, x) => esc(V(p + k, x)), rol = V(p + 'rol', o ? o.rol : 'Responsabil');
  const camp = (k, t, x, a = 'required') => `<div><label for="${p + k}">${t}</label><input id="${p + k}" name="${k}" maxlength="80" ${a} value="${v(k, x)}"></div>`;
  return `${o ? fisa(o) : ''}<form id="f-angajat" class="fisa" data-id="${o ? o.id : ''}"><h2>${o ? 'Modificați datele' : 'Angajat nou'}</h2><div class="pereche">${camp('nume', 'Nume și prenume', o ? o.nume : '')}
<div><label for="${p}rol">Rol în aplicație</label><select id="${p}rol" name="rol" data-rol="${p}">${optiuni(Object.keys(ROLURI), rol)}</select></div>${camp('functie', 'Funcția', o ? o.functie : ROLURI[rol].functie)}${camp('login', 'Poșta electronică (cu ea intră în aplicație)', o ? o.login : '', 'type="email" required autocapitalize="none" spellcheck="false" autocomplete="off"')}${camp('telefon', 'Telefon', o ? o.telefon : '', 'inputmode="tel"')}</div>
<p class="nota">${ROLURI[rol].vede}.</p>${['Responsabil', 'Achiziții', 'Conducere', 'Administrator'].includes(rol) ? `<fieldset><legend>Șantiere</legend><div class="bife">${toateSantierele().map((s, i) => `<label><input type="checkbox" id="${p}s${i}" name="s${i}"${V(p + 's' + i, (o ? o.santiere.includes(s) : rol !== 'Responsabil') ? 'da' : '') ? ' checked' : ''}>${s}</label>`).join('')}</div></fieldset>` : ''}
<label for="${p}atributii">Atribuții, câte una pe rând</label><textarea id="${p}atributii" name="atributii" rows="7" required>${v('atributii', (o ? o.atributii : ROLURI[rol].atributii).join('\n'))}</textarea><button class="cta">${o ? 'Salvează' : 'Creează contul'}</button></form>
${o && o.id !== S.cine && o.activ ? `<section class="fisa"><h2>Intrarea în cont</h2>${CODURI[o.id] ? `<p>Cod de intrare: <b class="cod">${esc(CODURI[o.id])}</b></p><p class="nota">Dați-l doar acestui angajat. Îl scrie la parolă, apoi își alege parola lui.</p>` : `<p class="nota">${o.areParola ? 'Are parolă. Dacă a uitat-o, faceți un cod nou. Parola veche nu va mai merge.' : 'Nu și-a ales încă parola.'}</p>${buton({ cod: String(o.id) }, 'codNou', 'Fă un cod de intrare nou', 'doi')}`}</section>` : ''}${o && o.id !== S.cine ? `<button class="doi${o.activ ? ' rau' : ''}" data-cont="${o.id}">${o.activ ? 'Închide contul' : 'Redeschide contul'}</button>` : ''}`;
}

// ---------- Asistentul
const CU_POZE = 4;
let VOCE = null, asculta = false, A = { poze: [] };
const pasUrmator = c => ({ desemnat: 'pornit', pornit: 'ridicat', ridicat: 'livrat' })[stare(c)];
const SPUS = { pornit: 'Iau comanda în lucru', ridicat: 'Am ridicat marfa', livrat: 'Am livrat la șantier' };
const curseActive = () => S.db.comenzi.filter(c => vad(c) && !incheiat(c) && pasUrmator(c));
const context = () => { const l = c => ({ cod: c.cod, material: c.material, um: c.um, santier: c.santier, bloc: c.bloc, furnizor: c.furnizor });
  return { rol: om().rol, text: V('a-text').trim(), poze: A.poze.length, santiere: om().santiere,
    curse: om().rol === 'Șofer' ? curseActive().map(c => ({ ...l(c), cantitate: c.cant, pas_urmator: pasUrmator(c) })) : [],
    blocuri: [...new Set(om().santiere.flatMap(blocuri))], dePrimit: om().rol === 'Șofer' ? [] : S.db.comenzi.filter(c => vad(c) && dePrimit(c)).map(c => ({ ...l(c), ramas_de_primit: Math.round((c.cant - c.primit) * 1000) / 1000 })) }; };
function exemple() {
  if (om().rol === 'Șofer') return curseActive().slice(0, 2).map(c => ({ pornit: 'Plec după ', ridicat: 'Am ridicat ', livrat: 'Am livrat la șantier ' })[pasUrmator(c)] + c.material + (pasUrmator(c) === 'ridicat' ? ', avizul 3321' : ''));
  const p = S.db.comenzi.find(c => vad(c) && dePrimit(c)), s = om().santiere[0];
  return [`Urgent la ${s}, bloc B1: 20 de saci de ciment M400 și 5 kg de cuie D100`, ...(p ? [`Am primit ${nr(p.cant - p.primit)} ${p.um} ${p.material}, avizul 1520`] : []), `Azi la ${s} bobcatul a lucrat 6 ore`];
}
function asistent() {
  if (!S.db.asistent) return '<p class="gol">Asistentul nu este disponibil aici. Administratorul nu l-a pornit încă. Formularele obișnuite merg ca înainte.</p>';
  const sofer = om().rol === 'Șofer';
  return `<section class="fisa"><h1>${sofer ? 'Spuneți ce ați făcut' : 'Spuneți ce vă trebuie sau ce ați primit'}</h1><p class="nota">${sofer ? 'Asistentul găsește cursa și pregătește pasul.' : 'Asistentul completează comanda, recepția sau registrul.'} Dumneavoastră verificați și confirmați.</p>
<label for="a-text">${VOCE ? 'Vorbiți sau scrieți' : 'Scrieți sau apăsați microfonul de pe tastatura telefonului'}</label><textarea id="a-text" rows="4" maxlength="4000">${esc(V('a-text'))}</textarea><p class="nota" id="a-partial" aria-live="polite"></p>
<div class="alaturi">${VOCE ? `<button class="doi${asculta ? ' ascult' : ''}" id="a-voce" aria-pressed="${asculta}">${ic('asistent')}${asculta ? 'Gata' : 'Vorbiți'}</button>` : ''}${CU_POZE ? `<label class="doi" for="a-poza">${ic('poza')}Poză<input id="a-poza" type="file" accept="image/*" multiple></label>` : ''}</div>
${A.poze.length ? `<div class="mici">${A.poze.map((x, i) => `<div><img src="${esc(x)}" alt="Poza ${i + 1}"><button class="sterge" data-scoate="${i}" aria-label="Scoate poza ${i + 1}">Scoate</button></div>`).join('')}</div>` : ''}
${A.lucru ? '<p class="ajutor" role="status">Asistentul citește. Poate dura până la un minut.</p><button class="doi" id="a-stop">Oprește</button>' : `${A.spus ? `<p class="ajutor" role="alert">${ic('asistent')}<span>${esc(A.spus)}</span></p>` : ''}${A.goleste ? '<button class="doi rau" id="a-goleste">Golește comanda începută</button>' : ''}<button class="cta mare" id="a-trimite">Trimite asistentului</button>`}</section>
${A.lista ? `<h2>De verificat și confirmat</h2><ul class="lista">${A.lista.map(k => randComanda(gaseste(k))).join('')}</ul>` : V('a-text') || A.poze.length ? '' : `<h2>Exemple</h2><ul class="lista">${exemple().map(t => `<li><button class="rand exemplu" data-exemplu="${esc(t)}">${esc(t)}</button></li>`).join('')}</ul>`}
<p class="nota">Textul și pozele de aici se trimit la Claude ca să fie citite. Nu trimiteți acte personale.</p>`;
}
const blob = u => { const b = atob(u.split(',')[1]); return new Blob([Uint8Array.from(b, x => x.charCodeAt(0))], { type: 'image/jpeg' }); };
const opreste = () => { if (A.lucru) A.lucru.abort(); if (VOCE && asculta) VOCE.stop(); };
const peAsistent = () => om() && ruta().baza === 'asistent';

async function intreaba() {
  if (VOCE && asculta) await VOCE.stop();
  if (A.lucru || !peAsistent()) return;
  const x = context(), poze = A.poze.map(p => p), cine = S.cine;
  if (!x.text && !poze.length) { A.spus = VOCE ? 'Vorbiți, scrieți sau adăugați o poză.' : 'Scrieți ceva sau adăugați o poză.'; return arata(); }
  if (x.rol === 'Șofer' && !x.curse.length) { A.spus = 'Nu aveți nicio cursă de făcut acum.'; return arata(); }
  const ctl = new AbortController(), eu = A = { poze, lucru: ctl };
  arata();
  let r, spus = '';
  try { r = asistentCurata((await cere('asistent', { text: x.text, poze }, '', ctl.signal)).raspuns, x); }
  catch (e) { spus = ctl.signal.aborted ? '' : e instanceof Eroare ? e.message : 'Asistentul nu a răspuns. Încercați din nou sau completați formularul.'; }
  if (A !== eu || S.cine !== cine) return;
  delete A.lucru; A.spus = spus;
  if (!peAsistent()) return;
  if (r && !ctl.signal.aborted) return aplica(r, poze);
  arata();
}
async function aplica(r, poze) {
  const verifica = 'Completat de asistent. Verificați înainte de a confirma. ' + r.mesaj, gata = loc => { A = { poze: [] }; delete S.ciorne['a-text']; mergi(loc); };
  if (r.tip === 'intrebare') { A.spus = r.mesaj; return arata(); }
  if (r.tip === 'comanda') {
    if (r.linii.length && r.linii.every(eBeton) && areBeton()) { A = { poze: [] }; delete S.ciorne['a-text']; const v = Object.keys(S.ciorne).filter(k => k.startsWith('n-')).map(k => [k, S.ciorne[k]]); inBeton(r.linii, r.santier, r.bloc, r.termen); v.forEach(([k, x]) => { S.ciorne[k] = x; }); return arata(); }
    const vechi = linii().filter(l => l.m || l.c), t = V('n-urgent') === 'da' ? 'urgent' : V('n-termen');
    const alta = (nou, v) => nou && v && nou !== v;
    if (vechi.length && (alta(r.santier, V('n-santier')) || alta(r.bloc, V('n-bloc')) || alta(r.termen, t))) { A.spus = 'Aveți deja o comandă începută, pentru alt loc sau alt termen. Trimiteți-o sau goliți-o, apoi apăsați din nou „Trimite asistentului”.'; A.goleste = true; return arata(); }
    if (r.santier || !vechi.length) S.ciorne['n-santier'] = r.santier;
    if (r.bloc || !vechi.length) S.ciorne['n-bloc'] = r.bloc;
    if (r.termen || !vechi.length) { S.ciorne['n-urgent'] = r.termen === 'urgent' ? 'da' : ''; S.ciorne['n-termen'] = r.termen === 'urgent' ? '' : r.termen; }
    S.ciorne['n-linii'] = JSON.stringify([...vechi, ...r.linii]);
    const lipsa = [!V('n-santier') && 'șantierul', !V('n-bloc') && 'blocul', V('n-urgent') !== 'da' && !V('n-termen') && 'data', r.linii.some(l => !l.c) && 'cantitatea', r.linii.some(l => !l.u) && 'unitatea de măsură'].filter(Boolean);
    NOTE.noua = verifica + (lipsa.length ? ' De completat: ' + lipsa.join(', ') + '.' : '') + (vechi.length ? ' Materialele noi sunt adăugate la comanda începută.' : '');
    return gata('noua');
  }
  if (r.tip === 'registru') {
    const p = 'g-' + r.id + '-'; S.ciorne[p + 'santier'] = r.santier;
    for (const k in r.campuri) S.ciorne[p + k] = r.campuri[k];
    NOTE['adauga-' + r.id] = verifica + (r.santier ? '' : ' De completat: șantierul.');
    return gata('adauga-' + r.id);
  }
  // Mai multe poze la o singură comandă: se păstrează prima; la mai multe comenzi poza nu se leagă singură decât dacă e una
  const poza = poze.length && (r.lista.length === 1 || poze.length === 1) ? await micsoreaza(blob(poze[0])).catch(() => '') : '';
  for (const y of r.lista) { const c = gaseste(y.cod), loc = 'comanda-' + y.cod;
    POZE[y.cod] = { poza, aviz: y.aviz };
    if (r.tip === 'receptie') { S.ciorne['r-' + y.cod + '-cant'] = y.cant; if (y.aviz) S.ciorne['r-' + y.cod + '-aviz'] = y.aviz; const rest = c.cant - c.primit, n = numar(y.cant);
      NOTE[loc] = verifica + (!n ? ' De completat: cantitatea primită.' : n > rest + 1e-6 ? ` Atenție, este mai mult decât s-a comandat: ${nr(n)} față de ${nr(rest)} ${c.um}.` : ''); }
    else NOTE[loc] = (y.pas === pasUrmator(c) ? `Asistentul a găsit cursa. Apăsați „${SPUS[y.pas]}” dacă este corect.` : `Ați spus „${SPUS[y.pas]}”, dar la această cursă urmează „${SPUS[pasUrmator(c)]}”.`) + (y.aviz ? ` Se salvează avizul ${y.aviz}.` : '') + ' ' + r.mesaj; }
  if (r.lista.length === 1) return gata('comanda-' + r.lista[0].cod);
  A = { poze: [], lista: r.lista.map(y => y.cod), spus: `Am găsit ${r.lista.length} comenzi. Deschideți fiecare și confirmați. ${r.mesaj}` }; delete S.ciorne['a-text']; arata();
}
// Vocea: recunoașterea din browser, unde merge bine (Android, calculator). Pe iPhone se folosește microfonul tastaturii.
const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const Rec = !IPHONE && (window.SpeechRecognition || window.webkitSpeechRecognition);
if (Rec) {
  let rec = null, gata = null;
  VOCE = {
    start() {
      rec = new Rec(); rec.lang = 'ro-RO'; rec.interimResults = true; rec.continuous = true; const cine = S.t;
      rec.onresult = e => { if (S.t !== cine) return; let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) { const v = V('a-text'); S.ciorne['a-text'] = (v && !/\s$/.test(v) ? v + ' ' : v) + t.trim(); if ($('a-text')) $('a-text').value = V('a-text'); tine(); } else p += t; } if ($('a-partial')) $('a-partial').textContent = p; };
      rec.onerror = e => { if (e.error === 'not-allowed') A.spus = 'Microfonul este oprit pentru aplicație. Porniți-l din setările telefonului sau scrieți.'; else if (!['no-speech', 'aborted'].includes(e.error)) A.spus = 'Dictarea nu merge acum. Folosiți microfonul de pe tastatură sau scrieți.'; };
      rec.onend = () => { asculta = false; if (gata) gata(); gata = null; if (peAsistent()) arata(); };
      asculta = true; try { rec.start(); } catch (e) { asculta = false; } if (peAsistent()) arata(); return Promise.resolve();
    },
    stop: () => new Promise(bine => { if (!rec || !asculta) return bine(); gata = bine; rec.stop(); setTimeout(bine, 2000); })
  };
}

// ---------- Notificările pe telefon
const INSTALATA = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let N = 'citesc', SW = null, instalare = null; // N: pornite, oprite, refuzate, instaleaza, lipsa, eroare
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalare = e; if (om()) arata(); });
const chei = s => S.t + '|' + s.endpoint;
async function abonare() { const r = await navigator.serviceWorker.ready; return r.pushManager.getSubscription(); }
const inregistreaza = async s => { const j = s.toJSON(); const x = await cere('telefon', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }); primeste(x); S.abonat = chei(s); tine(); };
async function stareNotificari() {
  const era = N;
  try {
    if (!('serviceWorker' in navigator)) N = 'lipsa';
    else if (IPHONE && !INSTALATA) N = 'instaleaza';
    else if (!('PushManager' in window) || !('Notification' in window)) N = 'lipsa';
    else if (Notification.permission === 'denied') N = 'refuzate';
    else { const s = Notification.permission === 'granted' && await abonare(); N = s ? 'pornite' : 'oprite'; if (s && S.t && S.abonat !== chei(s)) await inregistreaza(s); }
  } catch (e) { N = 'eroare'; }
  if (N !== era && om() && !scriu()) arata();
}
const octeti = b => { const s = atob(b.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - b.length % 4) % 4)); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function pornesteNotificari() {
  const p = await Notification.requestPermission(); // direct la apăsare, altfel iPhone nu întreabă
  if (p !== 'granted') { N = p === 'denied' ? 'refuzate' : 'oprite'; return arata(); }
  if (LUCRU) return; LUCRU++; document.body.classList.add('lucru'); $('mesaj').textContent = 'Se pornesc notificările…'; clearTimeout(tMesaj);
  try {
    const r = await navigator.serviceWorker.ready; let s = await r.pushManager.getSubscription();
    if (s && s.options.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(s.options.applicationServerKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== S.db.notificari) { await s.unsubscribe(); s = null; }
    s = s || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octeti(S.db.notificari) });
    await inregistreaza(s); N = 'pornite'; await cere('proba', {}, crypto.randomUUID()); spune('Pornite. Acum trebuie să primiți o notificare de probă.', 9000);
  } catch (e) { N = 'eroare'; spune(e instanceof Eroare ? e.message : 'Notificările nu au pornit. Încercați din nou.', 9000); }
  finally { LUCRU--; document.body.classList.remove('lucru'); }
  arata();
}
const TEXTN = { pornite: 'Pornite pe acest telefon.', oprite: 'Oprite pe acest telefon. Fără ele nu aflați când aveți ceva de făcut.', refuzate: 'Blocate pentru această aplicație. Deschideți setările telefonului, la Notificări, și permiteți-le pentru Achiziții SCI.', instaleaza: 'Pe iPhone și iPad, notificările merg doar din aplicația pusă pe ecranul principal. În Safari apăsați butonul Partajare, apoi „Adaugă la ecranul principal”, și deschideți aplicația de acolo.', lipsa: 'Acest browser nu primește notificări. Deschideți aplicația în Chrome sau, pe iPhone, în Safari, cu sistemul la zi.', eroare: 'Notificările nu au pornit. Încercați din nou.', citesc: 'Se verifică…' };
const notificari = () => `<section class="fisa"><h2>Notificări pe telefon</h2><p>${TEXTN[N]}</p>${['oprite', 'eroare'].includes(N) ? '<button class="cta" data-n="porneste">Pornește notificările</button>' : ''}${N === 'pornite' ? '<button class="doi" data-n="proba">Trimite-mi o notificare de probă</button>' : ''}${instalare ? '<button class="doi" data-n="instaleaza">Instalează aplicația pe telefon</button>' : ''}</section>`;
const avertisment = () => ['pornite', 'citesc'].includes(N) ? '' : `<div class="alarma"><span>${N === 'instaleaza' ? 'Puneți aplicația pe ecranul principal ca să primiți notificări.' : 'Notificările sunt oprite pe acest telefon.'}</span>${['oprite', 'eroare'].includes(N) ? '<button data-n="porneste">Pornește</button>' : '<button data-mergi="fisa">Cum fac</button>'}</div>`;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.nou) improspateaza(); if (e.data && e.data.mergi && om()) { improspateaza(); mergi(e.data.mergi); } });
}
setTimeout(stareNotificari);
document.addEventListener('visibilitychange', () => { if (!document.hidden) stareNotificari(); });

// ---------- Desenarea
let ultim = '';
function arata() {
  if (!om()) { app.className = 'afara'; app.innerHTML = intrare(); ultim = ''; return tine(); }
  app.className = '';
  if (location.hash !== '#noua-beton') VEZI = false;
  const { ec, arg, baza } = ruta(), eu = om(), poz = [...document.querySelectorAll('.corp,.corp>*')].map(x => x.scrollTop);
  const activ = document.activeElement && document.activeElement.id, cur = activ && document.activeElement.selectionStart;
  const c = ec === 'comanda' && S.db.comenzi.find(x => x.cod === arg && vad(x)), g = ['registru', 'adauga'].includes(ec) && REGISTRE.find(x => x.id === arg);
  const bt = ec === 'beton' && (S.db.beton || []).find(x => x.cod === arg);
  if (bt) S.filtru = 'beton'; else if (S.filtru === 'beton' && (c || !areBeton())) S.filtru = 'active';
  let titlu = (FILE[eu.rol].find(f => f[0] === baza) || [])[1], inapoi = '', corp;
  const doua = (st, dr, areDr) => `<main class="corp doua${areDr ? '' : ' lista-ea'}"><div class="pan stanga">${st}</div><div class="pan dreapta">${dr}</div></main>`;
  if (baza === 'comenzi') { corp = doua(lista(c ? c.cod : bt && bt.cod), bt ? beton(bt) : c ? comanda(c) : `<p class="gol">Alegeți o ${eu.rol === 'Șofer' ? 'cursă' : 'comandă'} din listă.</p>`, c || bt); if (bt) { titlu = 'Beton ' + bt.cod; inapoi = 'comenzi'; } if (c) { titlu = 'Comanda ' + c.cod; inapoi = 'comenzi'; } }
  else if (baza === 'registre') { corp = doua(registre(g && g.id), g ? (ec === 'adauga' && eu.rol === 'Responsabil' ? adauga(g) : registru(g)) : '<p class="gol">Alegeți un registru din listă.</p>', g); if (g) { titlu = g.nume; inapoi = ec === 'adauga' ? 'registru-' + g.id : 'registre'; } }
  else if (baza === 'angajati') { const o = S.db.oameni.find(x => String(x.id) === arg), are = o || arg === 'nou'; corp = doua(angajati(arg), are ? angajat(o) : '<p class="gol">Alegeți un angajat din listă.</p>', are); if (are) { titlu = o ? o.nume : 'Angajat nou'; inapoi = 'angajati'; } }
  else if (baza === 'fisa') { titlu = 'Contul meu'; inapoi = FILE[eu.rol][0][0]; corp = `<main class="corp"><div class="pan">${notificari()}${fisa(eu)}<button class="doi" id="iesire">Ieși din cont</button></div></main>`; }
  else corp = `<main class="corp"><div class="pan">${baza === 'noua' ? (arg === 'beton' && areBeton() ? nouaBeton() : noua()) : baza === 'asistent' ? asistent() : rezumat()}</div></main>`;
  const n = S.db.comenzi.filter(x => vad(x) && !incheiat(x) && asteapta(x)).length + (S.db.beton || []).filter(x => !gataB(x) && asteaptaB(x)).length;
  app.innerHTML = `<div class="alarme"><div id="fara-net" class="alarma"${FARA_NET ? '' : ' hidden'}><span>Fără legătură cu serverul. Vedeți ultimele date primite.</span></div>${baza === 'fisa' ? '' : avertisment()}</div><header class="sus">${inapoi ? `<button class="inapoi" data-mergi="${inapoi}" aria-label="Înapoi">${ic('inapoi')}</button>` : ''}<div><h1>${esc(titlu)}</h1><p>${esc(eu.nume)}, ${esc(eu.functie.toLowerCase())}</p></div>${baza === 'fisa' ? '' : `<a class="inapoi" href="#fisa" aria-label="Contul meu și fișa postului">${ic('eu')}</a>`}</header>${corp}
<nav aria-label="Meniu">${FILE[eu.rol].map(f => `<a href="#${f[0]}"${f[0] === baza ? ' aria-current="page"' : ''}>${ic(f[1] === 'Curse' ? 'curse' : f[0])}<span>${f[1]}</span>${f[0] === 'comenzi' && n ? `<b aria-label="${n} de rezolvat">${n}</b>` : ''}</a>`).join('')}</nav>`;
  const acum = S.cine + baza, e = [...document.querySelectorAll('.corp,.corp>*')];
  if (acum === ultim.split('|')[0]) e.forEach((x, i) => { if (!x.classList.contains('dreapta') || acum + '|' + ec + arg === ultim) x.scrollTop = poz[i] || 0; });
  ultim = acum + '|' + ec + arg;
  if (activ && $(activ) && app.contains($(activ))) { $(activ).focus({ preventScroll: true }); try { $(activ).setSelectionRange(cur, cur); } catch (x) {} }
  tine();
}

// ---------- Acțiuni
const numar = s => { const n = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n > 0 && /^[\d\s]+([.,]\d+)?$/.test(String(s).trim()) ? n : 0; };
const uita = p => Object.keys(S.ciorne).filter(k => k.startsWith(p)).forEach(k => delete S.ciorne[k]);
const gaseste = cod => S.db.comenzi.find(c => c.cod === cod);
const micsoreaza = (f, max = 1000) => new Promise((bine, rau) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), p = document.createElement('canvas'); p.width = i.width * k; p.height = i.height * k; p.getContext('2d').drawImage(i, 0, 0, p.width, p.height); URL.revokeObjectURL(u); bine(p.toDataURL('image/jpeg', .7)); }; i.onerror = rau; i.src = u; });

const altul = () => { opreste(); A = { poze: [] }; NOTE = {}; POZE = {}; for (const k in CODURI) delete CODURI[k]; };
const adresa = () => location.origin + location.pathname;
const intra = async t => { S.t = t; S.ciorne = {}; S.db = null; S.santier = S.cauta = ''; S.filtru = 'active'; ALEGE = null; const x = await cere('citeste'); primeste(x); location.hash = FILE[om().rol][0][0]; arata(); stareNotificari(); };
// Butoanele de intrare: arată greșeala lângă câmp
async function laUsa(lucru) { if (LUCRU) return; LUCRU++; document.body.classList.add('lucru'); $('i-gresit').textContent = 'Se verifică…';
  try { await lucru(); } catch (e) { if (!om()) { S.t = ''; S.db = null; } if ($('i-gresit')) $('i-gresit').textContent = e instanceof Eroare ? e.message : 'Ceva nu a mers. Încercați din nou.'; }
  finally { LUCRU--; document.body.classList.remove('lucru'); } }

app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.mergi) return mergi(d.mergi);
  if (await apasaBeton(b)) return;
  if (d.n === 'porneste') return pornesteNotificari();
  if (d.n === 'proba') { if (await trimite('proba', { acum: Date.now() })) spune('Trimisă. Apare în câteva secunde.'); return; }
  if (d.n === 'instaleaza') { instalare.prompt(); instalare = null; return arata(); }
  if (b.id === 'p-inapoi') { ALEGE = null; return arata(); }
  if (d.poza) { if (LUCRU) return; b.disabled = true; b.textContent = 'Se încarcă…'; try { const x = await cere('poza', { cod: d.cod, i: +d.poza }); poze.set(d.cod + d.poza, x.poza); } catch (x) { spune(x.message); } return arata(); }
  if (b.id === 'iesire') { const s = await Promise.race([abonare().catch(() => null), new Promise(g => setTimeout(g, 1500))]); if (!await trimite('iesire', { t: S.t, endpoint: s ? s.endpoint : '' })) return; if (s) await s.unsubscribe().catch(() => {}); S.abonat = ''; N = 'oprite'; return iesi(); }
  if (d.cont) { const o = S.db.oameni.find(x => x.id === +d.cont), a = o.activ; if (await trimite('cont', { id: o.id })) { spune(a ? 'Contul este închis. Angajatul nu mai poate intra.' : 'Contul este din nou activ.'); arata(); } return; }
  if (b.id === 'a-voce') { if (asculta) VOCE.stop(); else { A.spus = ''; VOCE.start(); } return; }
  if (b.id === 'a-trimite') return intreaba();
  if (b.id === 'a-stop') return opreste();
  if (b.id === 'a-goleste') { uita('n-'); delete NOTE.noua; A.goleste = false; A.spus = 'Comanda începută a fost golită.'; return arata(); }
  if (d.exemplu) { S.ciorne['a-text'] = d.exemplu; arata(); return $('a-text').focus(); }
  if (d.scoate) { A.poze.splice(+d.scoate, 1); return arata(); }
  if (d.farapoza) { if (POZE[d.farapoza]) POZE[d.farapoza].poza = ''; return arata(); }
  if (d.f) { S.filtru = d.f; return arata(); }
  if (d.urgent !== undefined) { S.ciorne['n-urgent'] = d.urgent; return arata(); }
  if (d.sterge) { const L = linii(); L.splice(+d.sterge, 1); S.ciorne['n-linii'] = JSON.stringify(L); return arata(); }
  if (b.id === 'n-inca') { const L = linii(); L.push({ m: '', c: '', u: 'buc' }); S.ciorne['n-linii'] = JSON.stringify(L); arata(); $('n-m' + (L.length - 1)).focus(); return; }
  if (d.chei) { const x = S.db.registre.chei.find(y => y.id === +d.chei); if (await trimite('chei', { id: x.id, apartament: x.apartament, primit: x.primit })) { spune('Chei restituite.'); arata(); } return; }
  if (!d.ce) return;
  const k = d.ce + d.cod;
  if (d.ce !== 'preia' && sigur !== k) { sigur = k; arata(); setTimeout(() => { if (sigur === k) { sigur = ''; arata(); } }, 5000); return; }
  sigur = '';
  if (d.ce === 'codNou') { const x = await trimite('codNou', { id: +d.cod }); if (x) { CODURI[d.cod] = x.cod; arata(); } return; }
  const p = om().rol === 'Șofer' && POZE[d.cod] || {};
  if (!await trimite(d.ce, { cod: d.cod, poza: p.poza || '', aviz: p.aviz || '' })) return arata();
  delete POZE[d.cod]; delete NOTE['comanda-' + d.cod];
  spune({ preia: 'Comanda este la dumneavoastră. Stabiliți livrarea.', pornit: 'Cursă începută.', ridicat: 'Marfă ridicată. Șantierul este anunțat.', livrat: 'Livrată. Șantierul confirmă cantitatea.', retras: 'Comanda a fost anulată.' }[d.ce]);
  arata();
});
const scrie = e => {
  const x = e.target;
  if (x.id === 'f-cauta') { S.cauta = x.value; return arata(); }
  if (x.id === 'f-santier') { S.santier = x.value; return arata(); }
  if (x.id === 'n-santier' || /^g-\w+-santier$/.test(x.id)) { S.ciorne[x.id] = x.value; return arata(); }
  if (x.id === 'b-santier') { S.ciorne[x.id] = x.value; ['bloc', 'companie', 'locatie', 'contact'].forEach(k => delete S.ciorne['b-' + k]); return arata(); }
  if (x.dataset.bl !== undefined) { const L = liniiB(); L[+x.dataset.bl][x.dataset.k] = x.value; S.ciorne['b-linii'] = JSON.stringify(L); return tine(); }
  if (x.dataset.l !== undefined) { const L = linii(); L[+x.dataset.l][x.dataset.k] = x.value; S.ciorne['n-linii'] = JSON.stringify(L); return tine(); }
  if (x.id && !['file', 'password'].includes(x.type)) { S.ciorne[x.id] = x.type === 'checkbox' ? (x.checked ? 'da' : '') : x.value; if (x.dataset.rol) { ['functie', 'atributii'].forEach(k => { S.ciorne[x.dataset.rol + k] = [].concat(ROLURI[x.value][k]).join('\n'); }); return arata(); } tine(); }
};
app.addEventListener('input', e => { e.target.setCustomValidity && e.target.setCustomValidity(''); scrie(e); });
app.addEventListener('change', async e => {
  if (e.target.id !== 'a-poza') return;
  const eu = A, f = [...e.target.files]; let rele = 0, lipsa = 0;
  for (const x of f) { if (eu.poze.length >= CU_POZE) { lipsa++; continue; } try { eu.poze.push(await micsoreaza(x, 1600)); } catch (y) { rele++; } }
  eu.spus = [rele && 'O poză nu poate fi citită. Alegeți alta.', lipsa && `Se pot trimite cel mult ${CU_POZE} poze odată.`].filter(Boolean).join(' ');
  if (A === eu && peAsistent()) arata();
});
const cereNumar = x => { const n = numar(x.value); if (!n) { x.setCustomValidity('Scrieți un număr mai mare ca zero, de exemplu 12,5.'); x.reportValidity(); } return n; };

app.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, c = f.dataset.cod && gaseste(f.dataset.cod);
  if (f.id === 'f-intrare') {
    const login = $('i-login').value.trim(), parola = $('i-parola').value;
    return laUsa(async () => { const x = await cere('intra', { login, parola, adresa: adresa() }); if (x.alegeParola) { ALEGE = { login, parola, nume: x.nume }; arata(); return $('p-noua').focus(); } await intra(x.t); });
  }
  if (f.id === 'f-parola') {
    const noua = $('p-noua').value; if (noua !== $('p-iar').value) { $('i-gresit').textContent = 'Cele două parole nu sunt la fel.'; return; }
    return laUsa(async () => { const x = await cere('alegeParola', { ...ALEGE, noua, adresa: adresa() }); await intra(x.t); });
  }
  if (f.id === 'f-angajat') {
    const v = k => f.elements[k].value.trim(), o = S.db.oameni.find(x => x.id === +f.dataset.id), login = v('login').toLowerCase(), rol = v('rol');
    const nu = (k, t) => { f.elements[k].setCustomValidity(t); f.elements[k].reportValidity(); };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(login)) return nu('login', 'Scrieți adresa completă, de exemplu nume@gmail.com.');
    if (S.db.oameni.some(x => x !== o && x.login === login)) return nu('login', 'Această adresă este deja folosită.');
    if (S.db.oameni.some(x => x !== o && x.nume === v('nume'))) return nu('nume', 'Există deja un angajat cu acest nume.');
    if (o && o.id === S.cine && rol !== 'Administrator') return nu('rol', 'Nu vă puteți lua singur rolul de administrator.');
    const santiere = rol === 'Șofer' ? [] : toateSantierele().filter((s, i) => f.elements['s' + i].checked);
    if (rol !== 'Șofer' && !santiere.length) return spune('Bifați cel puțin un șantier.');
    const n = { nume: v('nume'), rol, functie: v('functie'), login, telefon: v('telefon'), santiere, atributii: v('atributii').split('\n').map(x => x.trim()).filter(Boolean) };
    const x = await trimite('angajat', { ...n, id: o ? o.id : '', atributii: n.atributii.join('\n') }); if (!x) return;
    if (x.cod) CODURI[x.id] = x.cod;
    uita('o-' + (o ? o.id : 'nou') + '-'); spune(o ? 'Datele au fost salvate.' : 'Contul a fost creat. Dați angajatului codul de intrare.');
    return mergi('angajat-' + x.id);
  }
  if (f.id === 'f-beton' || f.id === 'f-bprimit') return trimiteBeton(f);
  if (f.id === 'f-desemneaza') {
    const sofer = f.sofer.value;
    if (!await trimite('desemneaza', { cod: c.cod, furnizor: f.furnizor.value.trim(), sofer, nota: f.nota.value.trim() })) return;
    uita('d-' + c.cod); spune(sofer === FURNIZORUL ? 'Livrează furnizorul. Șantierul vede.' : 'Comanda a ajuns la ' + sofer + '.');
  } else if (f.id === 'f-receptie') {
    const n = cereNumar(f.cant); if (!n) return;
    let poza = POZE[c.cod] && POZE[c.cod].poza || '';
    if (f.poza.files[0]) try { poza = await micsoreaza(f.poza.files[0], 1600); } catch (x) { return spune('Fotografia nu poate fi citită. Alegeți alta.'); }
    if (!await trimite('receptie', { cod: c.cod, cant: n, aviz: f.aviz.value.trim(), poza })) return;
    const y = gaseste(c.cod);
    uita('r-' + c.cod); delete POZE[c.cod]; delete NOTE['comanda-' + c.cod]; spune(!y || y.t.confirmat ? 'Recepție confirmată. Comanda e încheiată.' : 'Recepție parțială. Mai lipsesc ' + nr(y.cant - y.primit) + ' ' + y.um + '.');
  } else if (f.id === 'f-noua') {
    const L = linii(), u = V('n-urgent') === 'da';
    for (let i = 0; i < L.length; i++) if (!cereNumar($('n-c' + i))) return;
    if (inBeton(L, $('n-santier').value, $('n-bloc').value, u ? 'urgent' : $('n-termen').value)) return;
    if (!await trimite('comanda', { santier: $('n-santier').value, bloc: $('n-bloc').value, termen: u ? 'urgent' : $('n-termen').value, linii: L.map(x => ({ material: x.m.trim(), cant: numar(x.c), um: x.u })) })) return;
    uita('n-'); delete NOTE.noua; S.filtru = 'active'; S.santier = ''; S.cauta = '';
    spune(L.length === 1 ? 'Comanda a plecat la achiziții.' : L.length + ' comenzi au plecat la achiziții.');
    return mergi('comenzi');
  } else if (f.id === 'f-registru') {
    const g = REGISTRE.find(x => x.id === f.dataset.g), r = {};
    for (const [k, , tip, , ob] of g.campuri) { const x = f.elements[k], v = x.value.trim(); if (!v) continue; if (tip === 'nr') { const n = numar(v); if (!n && (ob || !/^0([.,]0+)?$/.test(v))) { cereNumar(x); return; } r[k] = n; } else r[k] = v; }
    if (g.id === 'armatura' && !totArm(r)) { f.elements.D8.setCustomValidity('Scrieți cantitatea la cel puțin un diametru.'); f.elements.D8.reportValidity(); return; }
    if (!await trimite('rand', { registru: g.id, santier: $('g-' + g.id + '-santier').value, campuri: r })) return;
    uita('g-' + g.id + '-'); delete NOTE['adauga-' + g.id]; spune('Salvat în registrul ' + g.nume + '.');
    return mergi('registru-' + g.id);
  }
  arata();
});
addEventListener('hashchange', () => { sigur = ''; if (!peAsistent()) opreste(); arata(); });
arata(); improspateaza();
}
