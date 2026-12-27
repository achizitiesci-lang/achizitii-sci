{
// ---------- Depozit: ultimele date primite de la server, sesiunea și formularele începute
const CHEIE = 'achizitii-sci-1';
const citeste = () => { try { return JSON.parse(localStorage.getItem(CHEIE)); } catch (e) { return null; } };
const S = Object.assign({ t: '', cine: 0, db: null, filtru: 'active', santier: '', cauta: '', ciorne: {} }, citeste() || {});
// Ce ascunde comenzi nu se ține minte între deschideri, ca nimeni să nu piardă una din vedere
const fara = () => Object.assign(S, { card: '', sapt: '', furnizor: '', filtre: false, cauta: '' });
fara(); S.grup = S.grup || 'santier'; S.inchise = S.inchise || [];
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

const IC = { comenzi: '<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/>', curse: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>', registre: '<path d="M4 5h7v15H4zM13 5h7v15h-7zM6.500 9h2M15.500 9h2"/>', rezumat: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H3"/>', angajati: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>', eu: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', noua: '<path d="M12 5v14M5 12h14"/>', asistent: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', poza: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', clopot: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>', filtre: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', cauta: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>', exporta: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', jos: '<path d="M6 9l6 6 6-6"/>', santier: '<path d="M4 21V7l8-3v17M12 9l8 3v9M2.500 21h19M7 9.500h2M7 13h2M7 16.500h2M15 14h2M15 17.500h2"/>', furnizor: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>', alerta: '<path d="M12 4l9.500 16h-19zM12 10v4.500M12 17.200v.1"/>', inapoi: '<path d="M15 5l-7 7 7 7"/>', spre: '<path d="M9 5l7 7-7 7"/>' };
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const FILE = { Responsabil: [['comenzi', 'Comenzi'], ['noua', 'Comandă'], ['asistent', 'Asistent'], ['registre', 'Registre'], ['rezumat', 'Rezumat']], 'Achiziții': [['comenzi', 'Comenzi'], ['registre', 'Registre'], ['rezumat', 'Rezumat']], 'Șofer': [['comenzi', 'Curse'], ['asistent', 'Asistent']], Conducere: [['rezumat', 'Rezumat'], ['comenzi', 'Comenzi'], ['registre', 'Registre']], Administrator: [['angajati', 'Angajați'], ['rezumat', 'Rezumat'], ['comenzi', 'Comenzi'], ['registre', 'Registre']] };

const SEMN = 'M0 49L0 60.1L53.7 31.4L107.4 60.1L107.4 49L53.7 20.3ZM0 49M85.8 92L75.4 97.6L21.7 68.9L32.1 63.3ZM0 69.3L0 80.4L10.7 74.7L64.5 103.4L53.7 109.1L0 80.4L0 91.6L53.7 120.3L107.5 91.6L107.5 80.4L96.8 86.1L43 57.5L53.7 51.8L107.5 80.4L107.5 69.3L53.7 40.6ZM0 69.3M53.7 0L0 28.7L0 39.8L53.7 11.1L107.5 39.8L107.5 28.7ZM53.7 0M0 121.1L0 132.2L53.7 160.9L107.4 132.2L107.4 121.1L53.7 149.8ZM0 121.1M0 100.8L0 111.9L53.7 140.6L107.4 111.9L107.4 100.8L53.7 129.4ZM0 100.8';
const logo = (cuNume = true) => `<svg class="logo" viewBox="0 0 ${cuNume ? 438 : 107.5} 161" role="img" aria-label="Solomon Construct"><path class="semn" d="${SEMN}"/>${cuNume ? '<path class="nume" d="M148.3 83.1C145 83.1 141.8 82.6 138.8 81.7C135.8 80.7 133.4 79.5 131.6 78L134.3 72C136 73.3 138.1 74.4 140.6 75.3C143.1 76.2 145.7 76.6 148.3 76.6C150.5 76.6 152.3 76.4 153.6 75.9C155 75.4 156 74.7 156.6 73.9C157.3 73.1 157.6 72.2 157.6 71.1C157.6 69.8 157.1 68.8 156.2 68C155.3 67.2 154.1 66.6 152.6 66.1C151.2 65.7 149.5 65.3 147.8 64.9C146 64.5 144.2 64 142.4 63.4C140.6 62.9 139 62.2 137.5 61.3C136 60.5 134.8 59.3 133.9 57.9C133 56.4 132.5 54.6 132.5 52.3C132.5 50 133.2 47.9 134.4 46C135.6 44.1 137.5 42.6 140 41.4C142.5 40.3 145.7 39.7 149.5 39.7C152.1 39.7 154.6 40.1 157.1 40.7C159.5 41.3 161.7 42.3 163.6 43.5L161.1 49.6C159.2 48.4 157.3 47.6 155.3 47.1C153.2 46.5 151.3 46.2 149.5 46.2C147.3 46.2 145.5 46.5 144.2 47C142.8 47.5 141.9 48.2 141.3 49.1C140.6 49.9 140.3 50.9 140.3 52C140.3 53.2 140.8 54.3 141.7 55.1C142.6 55.9 143.8 56.5 145.2 56.9C146.7 57.3 148.3 57.8 150.1 58.2C151.9 58.6 153.7 59.1 155.5 59.6C157.3 60.1 158.9 60.8 160.4 61.7C161.9 62.5 163 63.6 164 65.1C164.9 66.5 165.3 68.4 165.3 70.6C165.3 72.8 164.7 74.9 163.5 76.8C162.3 78.7 160.4 80.2 157.8 81.4C155.3 82.5 152.1 83.1 148.3 83.1M190.6 76.2C192.8 76.2 194.7 75.9 196.5 75.1C198.3 74.4 199.9 73.4 201.2 72.1C202.5 70.7 203.6 69.1 204.3 67.4C205.1 65.6 205.4 63.6 205.4 61.4C205.4 59.2 205.1 57.3 204.3 55.5C203.6 53.7 202.5 52.1 201.2 50.8C199.9 49.4 198.3 48.4 196.5 47.7C194.7 47 192.8 46.6 190.6 46.6C188.5 46.6 186.5 47 184.8 47.7C183 48.4 181.4 49.4 180 50.8C178.7 52.1 177.7 53.7 176.9 55.5C176.2 57.3 175.8 59.2 175.8 61.4C175.8 63.6 176.2 65.5 176.9 67.3C177.7 69.1 178.7 70.7 180 72.1C181.3 73.4 182.9 74.4 184.7 75.1C186.5 75.9 188.5 76.2 190.6 76.2M190.7 83.1C187.4 83.1 184.4 82.6 181.6 81.5C178.8 80.4 176.4 78.9 174.4 76.9C172.3 75 170.7 72.7 169.6 70.1C168.5 67.4 167.9 64.6 167.9 61.4C167.9 58.3 168.5 55.4 169.6 52.8C170.7 50.1 172.3 47.9 174.4 45.9C176.4 44 178.8 42.4 181.6 41.4C184.4 40.3 187.4 39.7 190.6 39.7C193.9 39.7 196.9 40.3 199.7 41.4C202.4 42.4 204.8 44 206.9 45.9C208.9 47.9 210.5 50.1 211.6 52.8C212.8 55.4 213.3 58.3 213.3 61.4C213.3 64.6 212.8 67.4 211.6 70.1C210.5 72.7 208.9 75 206.9 77C204.8 78.9 202.4 80.4 199.7 81.5C196.9 82.6 193.9 83.1 190.7 83.1M217.8 82.5L217.8 40.3L225.6 40.3L225.6 75.9L247.7 75.9L247.7 82.5ZM217.8 82.5M269.8 76.2C271.9 76.2 273.9 75.9 275.7 75.1C277.5 74.4 279 73.4 280.4 72.1C281.7 70.7 282.7 69.1 283.5 67.4C284.2 65.6 284.6 63.6 284.6 61.4C284.6 59.2 284.2 57.3 283.5 55.5C282.7 53.7 281.7 52.1 280.4 50.8C279 49.4 277.5 48.4 275.7 47.7C273.9 47 271.9 46.6 269.8 46.6C267.6 46.6 265.7 47 263.9 47.7C262.1 48.4 260.5 49.4 259.2 50.8C257.9 52.1 256.8 53.7 256.1 55.5C255.3 57.3 255 59.2 255 61.4C255 63.6 255.3 65.5 256.1 67.3C256.8 69.1 257.8 70.7 259.2 72.1C260.5 73.4 262.1 74.4 263.9 75.1C265.7 75.9 267.6 76.2 269.8 76.2M269.8 83.1C266.5 83.1 263.5 82.6 260.7 81.5C258 80.4 255.6 78.9 253.5 76.9C251.5 75 249.9 72.7 248.8 70.1C247.6 67.4 247.1 64.6 247.1 61.4C247.1 58.3 247.6 55.4 248.8 52.8C249.9 50.1 251.5 47.9 253.5 45.9C255.6 44 258 42.4 260.7 41.4C263.5 40.3 266.5 39.7 269.8 39.7C273.1 39.7 276.1 40.3 278.8 41.4C281.6 42.4 284 44 286 45.9C288.1 47.9 289.7 50.1 290.8 52.8C291.9 55.4 292.5 58.3 292.5 61.4C292.5 64.6 291.9 67.4 290.8 70.1C289.7 72.7 288.1 75 286 77C284 78.9 281.6 80.4 278.8 81.5C276.1 82.6 273.1 83.1 269.8 83.1M297.8 82.5L297.8 40.3L304.2 40.3L322.7 71.1L319.3 71.1L337.4 40.3L343.9 40.3L343.9 82.5L336.5 82.5L336.5 52L338 52L322.6 77.7L319.1 77.7L303.5 52L305.3 52L305.3 82.5ZM297.8 82.5M372 76.2C374.1 76.2 376.1 75.9 377.9 75.1C379.7 74.4 381.3 73.4 382.6 72.1C383.9 70.7 385 69.1 385.7 67.4C386.5 65.6 386.8 63.6 386.8 61.4C386.8 59.2 386.5 57.3 385.7 55.5C385 53.7 383.9 52.1 382.6 50.8C381.3 49.4 379.7 48.4 377.9 47.7C376.1 47 374.1 46.6 372 46.6C369.9 46.6 367.9 47 366.1 47.7C364.3 48.4 362.8 49.4 361.4 50.8C360.1 52.1 359 53.7 358.3 55.5C357.6 57.3 357.2 59.2 357.2 61.4C357.2 63.6 357.6 65.5 358.3 67.3C359 69.1 360.1 70.7 361.4 72.1C362.7 73.4 364.3 74.4 366.1 75.1C367.9 75.9 369.9 76.2 372 76.2M372.1 83.1C368.8 83.1 365.7 82.6 363 81.5C360.2 80.4 357.8 78.9 355.7 76.9C353.7 75 352.1 72.7 351 70.1C349.9 67.4 349.3 64.6 349.3 61.4C349.3 58.3 349.9 55.4 351 52.8C352.1 50.1 353.7 47.9 355.7 45.9C357.8 44 360.2 42.4 363 41.4C365.7 40.3 368.8 39.7 372 39.7C375.3 39.7 378.3 40.3 381.1 41.4C383.8 42.4 386.2 44 388.3 45.9C390.3 47.9 391.9 50.1 393 52.8C394.2 55.4 394.7 58.3 394.7 61.4C394.7 64.6 394.2 67.4 393 70.1C391.9 72.7 390.3 75 388.3 77C386.2 78.9 383.8 80.4 381.1 81.5C378.3 82.6 375.3 83.1 372.1 83.1M400 82.5L400 40.3L406.5 40.3L432.9 72.8L429.7 72.8L429.7 40.3L437.5 40.3L437.5 82.5L431 82.5L404.6 50L407.8 50L407.8 82.5ZM400 82.5M143.8 121.2C142 121.2 140.4 120.9 138.9 120.4C137.4 119.8 136.1 119 135 117.9C133.9 116.9 133 115.6 132.4 114.2C131.8 112.8 131.5 111.2 131.5 109.5C131.5 107.8 131.8 106.2 132.4 104.8C133 103.4 133.9 102.1 135 101.1C136.1 100 137.4 99.2 138.9 98.6C140.4 98.1 142 97.8 143.8 97.8C145.8 97.8 147.5 98.1 149.1 98.8C150.7 99.5 152 100.5 153.1 101.8L149.8 104.9C149 104 148.1 103.4 147.2 102.9C146.2 102.5 145.2 102.2 144.1 102.2C143 102.2 142 102.4 141.2 102.8C140.3 103.1 139.5 103.6 138.8 104.3C138.2 104.9 137.7 105.7 137.3 106.6C137 107.4 136.8 108.4 136.8 109.5C136.8 110.6 137 111.6 137.3 112.4C137.7 113.3 138.2 114.1 138.8 114.7C139.5 115.4 140.3 115.9 141.2 116.2C142 116.6 143 116.8 144.1 116.8C145.2 116.8 146.2 116.5 147.2 116.1C148.1 115.6 149 115 149.8 114.1L153.1 117.2C152 118.5 150.7 119.5 149.1 120.2C147.5 120.9 145.8 121.2 143.8 121.2M167.1 116.8C168.1 116.8 169.1 116.6 169.9 116.2C170.8 115.9 171.5 115.4 172.2 114.7C172.8 114.1 173.3 113.3 173.7 112.4C174 111.6 174.2 110.6 174.2 109.5C174.2 108.4 174 107.4 173.7 106.6C173.3 105.7 172.8 104.9 172.2 104.3C171.5 103.6 170.8 103.1 169.9 102.8C169.1 102.4 168.1 102.2 167.1 102.2C166.1 102.2 165.2 102.4 164.3 102.8C163.5 103.1 162.7 103.6 162.1 104.3C161.4 104.9 160.9 105.7 160.6 106.6C160.2 107.4 160 108.4 160 109.5C160 110.6 160.2 111.5 160.6 112.4C160.9 113.3 161.4 114.1 162 114.7C162.7 115.4 163.4 115.9 164.3 116.2C165.2 116.6 166.1 116.8 167.1 116.8M167.2 121.2C165.4 121.2 163.7 120.9 162.2 120.4C160.7 119.8 159.3 118.9 158.2 117.9C157.1 116.8 156.3 115.6 155.6 114.2C155 112.7 154.7 111.2 154.7 109.5C154.7 107.8 155 106.3 155.6 104.8C156.3 103.4 157.1 102.2 158.3 101.1C159.4 100.1 160.7 99.2 162.2 98.6C163.7 98.1 165.3 97.8 167.1 97.8C168.9 97.8 170.6 98.1 172.1 98.6C173.6 99.2 174.9 100.1 176 101.1C177.1 102.2 178 103.4 178.6 104.8C179.2 106.2 179.5 107.8 179.5 109.5C179.5 111.2 179.2 112.7 178.6 114.2C178 115.6 177.1 116.9 176 117.9C174.9 118.9 173.6 119.8 172.1 120.4C170.6 120.9 168.9 121.2 167.2 121.2M183.7 120.8L183.7 98.2L188.1 98.2L201.5 114.5L199.3 114.5L199.3 98.2L204.5 98.2L204.5 120.8L200.2 120.8L186.8 104.5L188.9 104.5L188.9 120.8ZM183.7 120.8M217.4 121.2C215.6 121.2 213.8 121 212.2 120.5C210.5 120 209.2 119.4 208.1 118.6L209.9 114.6C210.9 115.3 212 115.9 213.4 116.4C214.7 116.8 216 117 217.4 117C218.4 117 219.3 116.9 219.9 116.7C220.5 116.5 221 116.2 221.3 115.9C221.6 115.5 221.8 115.1 221.8 114.6C221.8 114 221.5 113.5 221.1 113.1C220.6 112.8 220 112.5 219.2 112.3C218.4 112 217.5 111.8 216.6 111.6C215.7 111.4 214.7 111.2 213.8 110.9C212.9 110.6 212 110.2 211.2 109.7C210.4 109.2 209.8 108.6 209.3 107.8C208.8 107 208.6 106.1 208.6 104.8C208.6 103.5 209 102.4 209.7 101.3C210.3 100.2 211.4 99.4 212.8 98.7C214.2 98.1 216 97.8 218.2 97.8C219.6 97.8 221 97.9 222.4 98.3C223.8 98.6 225 99.1 226 99.8L224.4 103.8C223.3 103.2 222.3 102.7 221.2 102.4C220.2 102.1 219.1 102 218.1 102C217.1 102 216.3 102.1 215.6 102.4C215 102.6 214.5 102.9 214.2 103.3C214 103.6 213.8 104.1 213.8 104.6C213.8 105.2 214 105.6 214.5 106C215 106.4 215.6 106.6 216.4 106.9C217.2 107.1 218 107.3 219 107.5C219.9 107.7 220.9 108 221.8 108.2C222.7 108.5 223.6 108.9 224.4 109.4C225.1 109.9 225.8 110.5 226.3 111.3C226.8 112 227 113 227 114.2C227 115.5 226.6 116.6 225.9 117.7C225.2 118.8 224.1 119.6 222.7 120.3C221.3 120.9 219.5 121.2 217.4 121.2M236.5 120.8L236.5 102.4L229.2 102.4L229.2 98.2L249 98.2L249 102.4L241.7 102.4L241.7 120.8ZM236.5 120.8M267.5 120.8L261.8 112.6L267.4 112.6L273.2 120.8ZM258.3 112.8L256 110.4L262.6 110.4C264.2 110.4 265.4 110 266.2 109.3C267 108.6 267.4 107.6 267.4 106.4C267.4 105.1 267 104.2 266.2 103.5C265.4 102.8 264.2 102.4 262.6 102.4L256 102.4L258.3 99.9ZM253.1 120.8L253.1 98.2L262.8 98.2C265.9 98.2 268.4 98.9 270.1 100.4C271.9 101.8 272.7 103.8 272.7 106.4C272.7 108.1 272.3 109.5 271.5 110.8C270.7 112 269.6 112.9 268.1 113.6C266.7 114.2 264.9 114.5 262.9 114.5L256 114.5L258.3 112.2L258.3 120.8ZM253.1 120.8M286.3 121.2C283.1 121.2 280.6 120.3 278.8 118.5C277 116.7 276.1 114.2 276.1 110.9L276.1 98.2L281.3 98.2L281.3 110.7C281.3 112.8 281.8 114.4 282.7 115.3C283.5 116.3 284.8 116.8 286.4 116.8C288 116.8 289.2 116.3 290.1 115.3C291 114.4 291.4 112.8 291.4 110.7L291.4 98.2L296.6 98.2L296.6 110.9C296.6 114.2 295.7 116.7 293.9 118.5C292.1 120.3 289.6 121.2 286.3 121.2M312.3 121.2C310.5 121.2 308.9 120.9 307.4 120.4C305.9 119.8 304.6 119 303.5 117.9C302.4 116.9 301.5 115.6 300.9 114.2C300.3 112.8 300 111.2 300 109.5C300 107.8 300.3 106.2 300.9 104.8C301.5 103.4 302.4 102.1 303.5 101.1C304.6 100 305.9 99.2 307.4 98.6C308.9 98.1 310.5 97.8 312.3 97.8C314.3 97.8 316 98.1 317.6 98.8C319.2 99.5 320.5 100.5 321.6 101.8L318.3 104.9C317.5 104 316.6 103.4 315.7 102.9C314.7 102.5 313.7 102.2 312.6 102.2C311.5 102.2 310.5 102.4 309.7 102.8C308.8 103.1 308 103.6 307.3 104.3C306.7 104.9 306.2 105.7 305.8 106.6C305.5 107.4 305.3 108.4 305.3 109.5C305.3 110.6 305.5 111.6 305.8 112.4C306.2 113.3 306.7 114.1 307.3 114.7C308 115.4 308.8 115.9 309.7 116.2C310.5 116.6 311.5 116.8 312.6 116.8C313.7 116.8 314.7 116.5 315.7 116.1C316.6 115.6 317.5 115 318.3 114.1L321.6 117.2C320.5 118.5 319.2 119.5 317.6 120.2C316 120.9 314.3 121.2 312.3 121.2M331.4 120.8L331.4 102.4L324.2 102.4L324.2 98.2L343.9 98.2L343.9 102.4L336.7 102.4L336.7 120.8ZM331.4 120.8"/>' : ''}</svg>`;
const poza3d = (n, c = '') => `<img class="fig ${c}" src="img/${n}.webp" alt="" width="150" height="120">`;
const initiale = n => n.split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
// Capul fiecărui ecran principal: titlul, cine este în cont și, la dreapta, alegerea șantierului
const cap = (t, dr = '') => `<div class="cap-ecran"><div><h1>${t}</h1><p>${esc(om().nume)}</p></div>${dr}</div>`;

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
const iesi = () => { altul(); Object.assign(S, { t: '', cine: 0, db: null, ciorne: {}, santier: '' }); fara(); poze.clear(); arata(); scrollTo(0, 0); };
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
const culoare = c => ({ confirmat: 'verde', retras: 'gri', livrat: 'port', trimis: 'gri', preluat: 'gri' })[stare(c)] || 'albastru';
const pastila = (t, c) => `<span class="pastila ${c}">${esc(t)}</span>`;
const randComanda = (c, ales, fel) => `<li><a class="rand${urgent(c) ? ' urg' : ''}${ales === c.cod ? ' ales' : ''}${c.t.confirmat ? ' gata' : ''}" href="#comanda-${esc(c.cod)}"${ales === c.cod ? ' aria-current="true"' : ''}>
<div class="cap"><h3>${esc(c.material)}</h3>${pastila(textStare(c), culoare(c))}</div>
<div class="cap sub"><p>${esc([fel === 'santier' ? '' : c.santier, c.bloc, fel === 'furnizor' || om().rol === 'Șofer' ? '' : c.furnizor].filter(Boolean).join(', '))}</p><span class="${intarziat(c) ? 'tarziu' : ''}">${urgent(c) ? '<b>Urgent</b>' : incheiat(c) ? ora(c.t.confirmat || c.t.retras) : intarziat(c) ? 'Întârziată, ' + zi(c.termen) : termen(c)}</span></div>
<div class="cifre">${om().rol === 'Șofer' ? `<div><small>Cantitate</small><b>${nr(c.cant)} ${esc(c.um)}</b></div><div><small>De luat de la</small><b>${esc(c.furnizor)}</b></div></div></a></li>` : `<div><small>Comandat</small><b>${nr(c.cant)} ${esc(c.um)}</b></div><div><small>Primit</small><b>${nr(c.primit || 0)} ${esc(c.um)}</b><i class="bara"><u style="width:${Math.min(100, (c.primit || 0) / c.cant * 100)}%"></u></i></div><div><small>Livrează</small><b>${c.sofer ? esc(c.sofer) : 'nestabilit'}</b></div></div></a></li>`}`;
const alegeSantier = (toate = true) => om().santiere.length > 1 ? `<select id="f-santier" class="cip" aria-label="Șantier">${toate ? `<option value="">Toate</option>` : ''}${optiuni(om().santiere, S.santier)}</select>` : '';

// ---------- Cardurile cu cifre: fiecare filtrează lista când este apăsat
const ELIVRAT = c => om().rol === 'Șofer' && !!c.t.livrat;
const gataL = c => incheiat(c) || ELIVRAT(c);
const alerta = c => urgent(c) || intarziat(c);
const cuLivrare = c => ['desemnat', 'pornit', 'ridicat', 'livrat'].includes(stare(c));
const ziuaLui = c => incheiat(c) ? ziua(new Date(c.t.confirmat || c.t.retras)) : c.termen === 'urgent' ? ziua(new Date(c.t.trimis)) : c.termen;
const luni = (n = 0, de) => { const d = de ? new Date(de + 'T12:00') : new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + n * 7); return ziua(d); };
const LUNI = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'noi', 'dec'];
const textSapt = a => { const b = new Date(a + 'T12:00'); b.setDate(b.getDate() + 6); const f = ziua(b), l = x => LUNI[+x.slice(5, 7) - 1]; return `${+a.slice(8)}${l(a) === l(f) ? '' : ' ' + l(a)} – ${+f.slice(8)} ${l(f)}`; };
const inSapt = c => { if (!S.sapt || ruta().baza !== 'comenzi') return true; const z = ziuaLui(c); return z >= S.sapt && z < luni(1, S.sapt); };
const deBaza = () => S.db.comenzi.filter(vad).filter(c => om().rol === 'Șofer' || ((!S.santier || c.santier === S.santier) && inSapt(c)));
const card = (id, t, n, sub, fig, c = '') => `<button class="card ${c}" data-card="${id}" aria-pressed="${ruta().baza === 'comenzi' && cardul() === id}"><span class="t">${t}</span><strong>${n}</strong><small>${sub}</small>${poza3d(fig)}</button>`;
const cardul = () => S.filtru === 'incheiate' ? 'gata' : S.filtru === 'beton' ? '' : S.card || 'toate';
const cate = (n, una, multe) => n + ' ' + (n === 1 ? una : multe);
function carduri() {
  const l = deBaza(), d = l.filter(c => !gataL(c)), g = l.filter(c => gataL(c) && !c.t.retras), a = d.filter(alerta), v = d.filter(cuLivrare), sofer = om().rol === 'Șofer';
  if (sofer) { const m = d.filter(c => stare(c) === 'ridicat'); return `<div class="carduri">${card('toate', 'De livrat', d.length, cate(new Set(d.map(c => c.santier)).size, 'șantier', 'șantiere'), 'clipa')}${card('livrare', 'Marfă ridicată', m.length, 'în drum spre șantier', 'camion')}${card('gata', 'Livrate', g.length, 'în total', 'palet')}${card('alerte', 'Urgente', a.length, cate(d.filter(intarziat).length, 'întârziată', 'întârziate'), 'alerta', a.length ? 'al' : '')}</div>`; }
  return `<div class="carduri">${card('toate', 'Comenzi active', d.length, cate(new Set(d.map(c => c.santier)).size, 'șantier', 'șantiere'), 'clipa')}${card('livrare', 'Cu livrare', v.length, (d.length - v.length) + ' fără livrare', 'camion')}${card('gata', 'Recepționate', g.length, (g.length + d.length ? Math.round(g.length / (g.length + d.length) * 100) : 0) + '% din total', 'palet')}${card('alerte', 'Alerte', a.length, cate(d.filter(intarziat).length, 'întârziată', 'întârziate'), 'alerta', a.length ? 'al' : '')}</div>`;
}
const saptamana = () => `<div class="sapt"><button data-sapt="-1" aria-label="Săptămâna dinainte">${ic('inapoi')}</button><button data-sapt="0" class="mijloc"${S.sapt ? ' aria-label="Arată toate datele"' : ''}>${S.sapt ? textSapt(S.sapt) : 'Toate datele'}</button><button data-sapt="1" aria-label="Săptămâna următoare">${ic('spre')}</button></div>`;
// Lista care se vede acum, aceeași și pentru „Exportă”
function alese() {
  const q = S.cauta.trim().toLowerCase(), gt = S.filtru === 'incheiate';
  let l = deBaza().filter(c => gt === gataL(c));
  if (!gt && S.card === 'alerte') l = l.filter(alerta);
  if (!gt && S.card === 'livrare') l = l.filter(om().rol === 'Șofer' ? c => stare(c) === 'ridicat' : cuLivrare);
  if (!gt && S.card === 'deconf') l = l.filter(c => c.t.livrat);
  if (!gt && S.card === 'mele') l = l.filter(asteapta);
  if (S.furnizor) l = l.filter(c => c.furnizor === S.furnizor);
  if (q) l = l.filter(c => [c.material, c.furnizor, c.bloc, c.santier, c.sofer, c.cod].join(' ').toLowerCase().includes(q));
  const cheie = c => (urgent(c) ? '0' : '1') + (asteapta(c) ? '0' : '1') + (c.termen === 'urgent' ? '' : c.termen) + c.t.trimis;
  return l.sort((a, b) => gt ? (b.t.confirmat || b.t.retras || b.t.livrat) - (a.t.confirmat || a.t.retras || a.t.livrat) : cheie(a) < cheie(b) ? -1 : 1);
}
const grupe = l => { const m = new Map(); for (const c of l) { const k = S.grup === 'furnizor' ? c.furnizor || 'Fără furnizor' : c.santier; m.set(k, [...(m.get(k) || []), c]); } return [...m]; };
function lista(ales) {
  if (S.filtru === 'beton' && areBeton()) return listaBeton(ales);
  const sofer = om().rol === 'Șofer', l = alese(), mele = sofer ? 0 : deBaza().filter(c => !incheiat(c) && asteapta(c)).length, alte = S.cauta || S.furnizor || S.sapt || S.card || S.santier;
  const furn = [...new Set(S.db.comenzi.filter(vad).map(c => c.furnizor).filter(Boolean))].sort();
  return `${cap(sofer ? 'Cursele mele' : 'Comenzi și livrări', sofer ? '' : alegeSantier())}${filtre()}
${mele && S.filtru === 'active' ? `<button class="mele" data-card="mele" aria-pressed="${S.card === 'mele'}"><b>${mele}</b><span>${om().rol === 'Achiziții' ? (mele === 1 ? 'comandă așteaptă' : 'comenzi așteaptă') + ' achizițiile' : (mele === 1 ? 'livrare are' : 'livrări au') + ' nevoie de confirmarea dumneavoastră'}</span>${ic('spre')}</button>` : ''}
${sofer ? '' : `<div class="sus-lista">${saptamana()}${om().rol === 'Responsabil' ? `<a class="cta" href="#noua">${ic('noua')}Comandă nouă</a>` : ''}</div>`}${carduri()}
${sofer ? '' : `<div class="cautare"><button class="doi" id="f-filtre" aria-expanded="${S.filtre}">${ic('filtre')}Filtre${S.furnizor ? ' (1)' : ''}</button><div class="camp">${ic('cauta')}<input id="f-cauta" type="search" aria-label="Caută" placeholder="Caută în comenzi" value="${esc(S.cauta)}"></div></div>
${S.filtre ? `<div class="fisa filtre"><label for="f-furnizor">Furnizor</label><select id="f-furnizor">${optiuni(furn, S.furnizor, 'Toți furnizorii')}</select></div>` : ''}`}
<section class="registru"><header><h2>${sofer ? 'Curse' : 'Registrul comenzilor'} <span class="nr">${l.length}</span></h2>${sofer ? '' : `<div class="unelte-reg"><div class="seg mic"><button data-grup="santier" aria-pressed="${S.grup !== 'furnizor'}">Șantier</button><button data-grup="furnizor" aria-pressed="${S.grup === 'furnizor'}">Furnizor</button></div><button class="doi" id="exporta"${l.length ? '' : ' disabled'}>${ic('exporta')}Exportă</button></div>`}</header>
<div id="randuri">${l.length ? grupe(l).map(([k, x]) => { const al = x.filter(alerta).length, inc = S.inchise.includes(k); return `<div class="grup"><button class="cap-grup" data-pliaza="${esc(k)}" aria-expanded="${!inc}">${ic('jos')}${ic(S.grup === 'furnizor' ? 'furnizor' : 'santier')}<span>${esc(k)}</span>${al ? `<em>${ic('alerta')}${cate(al, 'alertă', 'alerte')}</em>` : `<small>${x.length}</small>`}</button>${inc ? '' : `<ul>${x.map(c => randComanda(c, ales, S.grup)).join('')}</ul>`}</div>`; }).join('') : `<div class="gol">${poza3d(sofer ? 'camion' : 'clipa')}<p>${alte ? 'Nicio comandă nu se potrivește.' : sofer ? 'Nu aveți curse aici. Când vi se dă o comandă, apare singură.' : 'Nicio comandă aici.'}</p>${alte ? '<button class="doi" id="fara-filtre">Arată toate comenzile</button>' : ''}</div>`}</div></section>`;
}
async function exporta() {
  const c = x => { x = String(x ?? ''); if (/^[=+\-@\t]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
  const t = '\ufeff' + [['Cod', 'Șantier', 'Bloc / Zonă', 'Material', 'U.M.', 'Comandat', 'Primit', 'Necesar până la', 'Furnizor', 'Livrează', 'Aviz / factură', 'Stare'], ...alese().map(o => [o.cod, o.santier, o.bloc, o.material, o.um, String(o.cant).replace('.', ','), String(o.primit || 0).replace('.', ','), o.termen === 'urgent' ? 'Urgent' : zi(o.termen), o.furnizor, o.sofer, o.aviz, textStare(o)])].map(l => l.map(c).join(';')).join('\r\n');
  const f = new File([t], 'Comenzi ' + azi() + '.csv', { type: 'text/csv' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); spune('Fișierul este descărcat. Se deschide în Excel.');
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
  return `<article class="fisa${c.t.confirmat ? ' gata' : ''}">${c.termen === 'urgent' ? '<span class="steag">Urgent</span>' : ''}<div class="erou"><div><h1>${esc(c.material)}</h1><p class="cant">${nr(c.cant)} ${esc(c.um)}</p>${pastila(textStare(c), culoare(c))}</div>${poza3d(c.t.livrat ? 'palet' : cuLivrare(c) ? 'camion' : 'clipa')}</div><div class="pasi" aria-hidden="true">${pasiiLui(c).map(p => `<i${c.t[p[0]] ? ' class="da"' : ''}></i>`).join('')}</div>
<dl>${rand('Șantier', c.santier + ', ' + c.bloc)}${c.termen === 'urgent' ? '' : `<dt>Necesar până la</dt><dd class="${intarziat(c) ? 'tarziu' : ''}">${termen(c)}${intarziat(c) ? ', întârziată' : ''}</dd>`}${rand('Furnizor', c.furnizor)}${rand('Livrează', c.sofer)}${rand('Mențiune', c.nota)}${rand('Comandat de', c.de)}${rand('Primit', c.primit ? nr(c.primit) + ' din ' + nr(c.cant) + ' ' + c.um : '')}${rand('Aviz / factură', c.aviz)}</dl>
${Array.from({ length: c.poze || 0 }, (_, i) => poze.has(c.cod + i) ? `<img class="poza" src="${esc(poze.get(c.cod + i))}" alt="Fotografia ${i + 1}">` : `<button class="doi" data-poza="${i}" data-cod="${esc(c.cod)}">${c.poze > 1 ? 'Vezi fotografia ' + (i + 1) : 'Vezi fotografia'}</button>`).join('')}</article>${jos}
<section class="fisa"${jos ? ' style="margin-top:14px"' : ''}><h2>${esc(textStare(c))}</h2><ol class="drum">${pasiiLui(c).map(([k, t]) => `<li${c.t[k] ? ' class="da"' : ''}><span>${t}${(c.cine || {})[k] ? '<small>' + esc(c.cine[k]) + '</small>' : ''}</span>${c.t[k] ? `<time>${ora(c.t[k])}</time>` : ''}</li>`).join('')}${c.t.retras ? `<li class="da"><span>Anulată de șantier</span><time>${ora(c.t.retras)}</time></li>` : ''}</ol></section>`;
}

const linii = () => { try { return JSON.parse(V('n-linii', '')) } catch (e) { return [{ m: '', c: '', u: 'buc' }]; } };
function noua() {
  const L = linii(), u = V('n-urgent') === 'da', sa = V('n-santier', S.santier || om().santiere[0]);
  return `${cap('Comandă nouă')}${taburi(false)}<form id="f-noua" class="fisa">${ajutor('noua')}<div class="pereche"><div><label for="n-santier">Șantier</label><select id="n-santier" required>${optiuni(om().santiere, sa, sa ? '' : 'Alegeți')}</select></div>
<div><label for="n-bloc">Bloc / Zonă</label><select id="n-bloc" required>${optiuni(blocuri(sa), V('n-bloc'), 'Alegeți')}</select></div></div>
<fieldset><legend>Necesar până la</legend><div class="seg"><button type="button" class="u" data-urgent="da" aria-pressed="${u}">Urgent</button><button type="button" data-urgent="" aria-pressed="${!u}">La o dată</button></div>
${u ? '' : `<input id="n-termen" type="date" aria-label="Data" required min="${azi()}" value="${esc(V('n-termen', peste(3)))}" style="margin-top:8px">`}</fieldset>
<fieldset><legend>Materiale</legend><datalist id="l-materiale">${optiuni(MATERIALE)}</datalist>${L.map((x, i) => `<div class="linie"><div><label for="n-m${i}">Material</label><input id="n-m${i}" data-l="${i}" data-k="m" list="l-materiale" required maxlength="150" value="${esc(x.m)}"></div>
<div><label for="n-c${i}">Cantitate</label><input id="n-c${i}" data-l="${i}" data-k="c" inputmode="decimal" required value="${esc(x.c)}"></div><div><label for="n-u${i}">U.M.</label><select id="n-u${i}" data-l="${i}" data-k="u" required>${optiuni(UM, x.u, x.u ? '' : 'Alegeți')}</select></div>${L.length > 1 ? `<button type="button" class="sterge" data-sterge="${i}">Scoate acest material</button>` : ''}</div>`).join('')}</fieldset>
<button type="button" class="doi" id="n-inca">Mai adaugă un material</button><button class="cta mare">Trimite la achiziții</button></form>`;
}

const alLui = id => S.db.registre[id].filter(r => om().santiere.includes(r.santier) && (!S.santier || r.santier === S.santier));
const cifre = t => t.map(x => `<div><strong>${nr(x[1])}</strong>${x[0]}</div>`).join('');
const FIG = { beton: 'betoniera', armatura: 'armatura', paleti: 'palet', ore: 'ceas', utilaje: 'excavator', chei: 'chei' };
const registre = ales => `${cap('Registre', alegeSantier())}<ul class="lista reg">${REGISTRE.map(g => { const l = alLui(g.id), t = g.total(l)[0]; return `<li><a class="rand legat${ales === g.id ? ' ales' : ''}" href="#registru-${g.id}">${poza3d(FIG[g.id])}<span><h3>${g.nume}</h3><p><b>${nr(t[1])}</b> ${t[0]}</p></span>${ic('spre')}</a></li>`; }).join('')}</ul>`;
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
  const dc = d.filter(c => c.t.livrat).length, reg = id => REGISTRE.find(g => g.id === id).total(alLui(id)), ut = reg('utilaje');
  const pe = om().santiere.filter(s => !S.santier || s === S.santier).map(s => { const x = d.filter(c => c.santier === s); return [s, x.length, x.filter(c => urgent(c) || intarziat(c)).length]; }), max = Math.max(1, ...pe.map(x => x[1]));
  return `${cap('Rezumat', alegeSantier())}${carduri()}${dc ? `<button class="mele" data-card="deconf"><b>${dc}</b><span>${dc === 1 ? 'livrare așteaptă' : 'livrări așteaptă'} confirmarea șantierului</span>${ic('spre')}</button>` : ''}
<section class="fisa" style="margin-bottom:22px"><h2>Comenzi deschise pe șantiere</h2><ul class="bari">${pe.map(([s, n, r]) => `<li><button data-sant="${esc(s)}"><div><span>${esc(s)}</span><span>${n}${r ? `, din care ${cate(r, 'alertă', 'alerte')}` : ''}</span></div><i><u class="r" style="width:${r / max * 100}%"></u><u style="width:${(n - r) / max * 100}%"></u></i></button></li>`).join('')}</ul></section>
<h2 class="spatiu">Din registre</h2><div class="cupa">${cifre([['m³ de beton livrați', reg('beton')[0][1]], ['tone de armătură livrate', reg('armatura')[0][1]], ['paleți pe șantier', reg('paleti')[0][1]], ['utilaje SCI pe șantier', ut[0][1]], ['utilaje defecte sau în reparație', ut[1][1]], ['predări de chei nerestituite', reg('chei')[0][1]]])}</div>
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
const filtre = () => { const sofer = om().rol === 'Șofer'; return `<div class="file"><div>${[['active', sofer ? 'De făcut' : 'Active'], ['incheiate', sofer ? 'Livrate' : 'Încheiate'], ...(areBeton() ? [['beton', 'Beton']] : [])].map(f => `<button data-f="${f[0]}" aria-pressed="${S.filtru === f[0]}">${f[1]}</button>`).join('')}</div></div>`; };
const culoareB = o => ({ livrata: 'verde', confirmata: 'verde', anulata: 'gri', trimisa: 'port' })[o.stare] || 'rosu';
const randBeton = (o, ales) => `<li><a class="rand${o.stare === 'refuzata' ? ' urg' : ''}${ales === o.cod ? ' ales' : ''}${gataB(o) ? ' gata' : ''}" href="#beton-${esc(o.cod)}"${ales === o.cod ? ' aria-current="true"' : ''}><div class="cap"><h3>${esc(o.element)}</h3>${pastila(TEXTB[o.stare], culoareB(o))}</div><div class="cap sub"><p>${esc(o.santier)}${o.bloc ? ', ' + esc(o.bloc) : ''}</p><span>${cand(o)}</span></div><div class="cifre"><div><small>Cantitate</small><b>${m3(o)}</b></div><div><small>Clasa</small><b>${esc([...new Set(o.linii.map(l => l.clasa))].join(', '))}</b></div><div><small>Turnare</small><b>${o.turnare === 'pompa' ? 'cu pompa' : 'din jgheab'}</b></div></div></a></li>`;
function listaBeton(ales) {
  const l = S.db.beton.filter(o => !S.santier || o.santier === S.santier), k = o => o.data + o.ora, d = l.filter(o => !gataB(o)).sort((a, b) => k(a) < k(b) ? -1 : 1), g = l.filter(gataB).sort((a, b) => k(a) < k(b) ? 1 : -1);
  const vine = d.filter(o => o.stare !== 'refuzata'), nec = d.filter(o => o.stare !== 'confirmata');
  return `${cap('Beton', alegeSantier())}${filtre()}${om().rol === 'Responsabil' ? `<div class="sus-lista"><a class="cta" href="#noua-beton">${ic('noua')}Comandă beton</a></div>` : ''}<div class="carduri"><div class="card"><span class="t">De turnat</span><strong>${nr(Math.round(vine.reduce((s, o) => s + totalBeton(o.linii), 0) * 100) / 100)}</strong><small>m³ în ${cate(vine.length, 'comandă', 'comenzi')}</small>${poza3d('betoniera')}</div><div class="card${nec.length ? ' al' : ''}"><span class="t">Neconfirmate</span><strong>${nec.length}</strong><small>de furnizor</small>${poza3d('alerta')}</div></div>
<section class="registru"><div id="randuri">${[['Urmează', d], ['Încheiate', g]].filter(x => x[1].length).map(x => `<div class="grup"><h2 class="cap-grup"><span>${x[0]}</span><small>${x[1].length}</small></h2><ul>${x[1].map(o => randBeton(o, ales)).join('')}</ul></div>`).join('') || `<div class="gol">${poza3d('betoniera')}<p>Nicio comandă de beton aici.</p></div>`}</div></section>`;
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
  return `<article class="fisa"><div class="erou"><div><h1>${esc(o.element)}</h1><p class="cant">${m3(o)}</p>${pastila(TEXTB[o.stare], culoareB(o))}</div>${poza3d('betoniera')}</div><dl>${rand('Când', cand(o))}${rand('Șantier', o.santier + (o.bloc ? ', ' + o.bloc : ''))}${o.linii.map(l => rand(l.clasa, nr(l.cant) + ' m³' + (l.nota ? ', ' + l.nota : '') + (l.livrat !== undefined ? ', livrat ' + nr(l.livrat) + ' m³' : ''))).join('')}${rand('Turnare', o.turnare === 'pompa' ? 'Cu pompa' + (o.pompa ? ', ' + nr(numar(o.pompa)) + ' m' : '') : 'Din jgheab')}${rand('Servicii pompare', o.pompare)}${rand('Tasare con', o.tasare)}${rand('Anti-îngheț', o.inghet && o.inghet + ' °C')}${rand('Mențiune', o.nota)}${rand('Contact', o.contact)}${rand('Aviz', o.aviz)}</dl></article>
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
  if (VEZI) return `${MOD() ? '' : cap('Comandă de beton') + taburi(true)}<section class="fisa"><h2>Așa apare în grupul furnizorului</h2><pre class="mesaj">${esc((MOD() && MOD().tTrimis ? '✏️ COMANDĂ MODIFICATĂ\n' + (schimbariBeton(MOD(), deTrimis()).join('\n') || 'Nu ați schimbat nimic.') + '\n\n' : '') + mesajBeton({ ...deTrimis(), cod: MOD() ? MOD().cod : '' }))}</pre></section><button class="cta mare" id="b-trimite">Trimite în grup</button><button class="doi" id="b-inapoi">Modifică</button>`;
  return `${MOD() ? `<div class="ajutor"><span>Modificați comanda ${esc(MOD().cod)}. Furnizorul primește un mesaj nou și confirmă din nou.</span></div><button type="button" class="doi" data-brenunt="1" style="margin:0 0 14px">Renunță la modificare</button>` : cap('Comandă de beton') + taburi(true)}<form id="f-beton" class="fisa">${ajutor('noua-beton')}<div class="pereche"><div><label for="b-santier">Șantier</label><select id="b-santier" required>${optiuni(MOD() ? [MOD().santier] : om().santiere, o.santier)}</select></div><div><label for="b-bloc">Bloc / Zonă</label><select id="b-bloc">${optiuni(blocuri(o.santier), o.bloc, 'Fără bloc')}</select></div>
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
const intrare = () => `<main class="intrare"><div class="marca">${logo()}<h1>Achiziții SCI</h1><p>Comenzi, livrări și registre pentru toate șantierele</p>${poza3d('camion-mare', 'mare')}</div>
<div class="usa">${ALEGE ? `<form id="f-parola"><h2>${esc(ALEGE.nume || 'Parolă nouă')}</h2><p class="nota">Alegeți parola dumneavoastră, de cel puțin 8 caractere. Nu o spuneți nimănui.</p><input type="email" autocomplete="username" value="${esc(ALEGE.login)}" hidden><label for="p-noua">Parola nouă</label><input id="p-noua" type="password" autocomplete="new-password" minlength="8" maxlength="200" required><label for="p-iar">Încă o dată</label><input id="p-iar" type="password" autocomplete="new-password" required><p id="i-gresit" role="alert"></p><button class="cta mare">Salvează și intră</button><button type="button" class="doi" id="p-inapoi">Înapoi</button></form>`
  : `<form id="f-intrare"><label for="i-login">Poșta electronică</label><input id="i-login" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(V('i-login'))}"><label for="i-parola">Parolă</label><input id="i-parola" type="password" autocomplete="current-password" required><p id="i-gresit" role="alert"></p><button class="cta mare">Intră</button></form><p class="nota">Prima dată intrați cu codul primit de la administrator, scris la parolă. Dacă ați uitat parola, cereți-i un cod nou.</p>`}</div></main>`;
const fisa = o => { const R = ROLURI[o.rol]; return `<article class="fisa"><h2>Fișa postului</h2><h1 style="margin-top:8px">${esc(o.nume)}</h1><p class="functie">${esc(o.functie)}</p>
<dl><dt>E-mail</dt><dd>${esc(o.login)}</dd><dt>Telefon</dt><dd>${esc(o.telefon || 'necompletat')}</dd>${o.auto ? `<dt>Automobil</dt><dd>${esc(o.auto)}</dd>` : ''}${o.rol === 'Șofer' ? '' : `<dt>Șantiere</dt><dd>${o.rol !== 'Responsabil' && o.santiere.length === toateSantierele().length ? 'Toate' : esc(o.santiere.join(', '))}</dd>`}<dt>Cont</dt><dd>${o.activ ? 'Activ' : 'Închis'}</dd></dl>
<h2 class="spatiu">Atribuții</h2><ul class="atr">${o.atributii.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2 class="spatiu">Acces în aplicație</h2><dl><dt>Vede</dt><dd>${R.vede}</dd><dt>Nu vede</dt><dd>${R.nu}</dd></dl></article>`; };
const CODURI = {};
const angajati = ales => `${cap('Angajați')}<a class="cta" style="margin:0 0 16px" href="#angajat-nou">Adaugă angajat</a><ul class="lista">${S.db.oameni.map(o => `<li><a class="rand legat${ales === String(o.id) ? ' ales' : ''}" href="#angajat-${o.id}"><i class="chip">${esc(initiale(o.nume))}</i><span><h3>${esc(o.nume)}</h3><p>${esc(o.functie)}${o.activ ? '' : ', cont închis'}</p></span>${ic('spre')}</a></li>`).join('')}</ul>`;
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
  return `${cap('Asistent')}<section class="fisa"><h2>${sofer ? 'Spuneți ce ați făcut' : 'Spuneți ce vă trebuie sau ce ați primit'}</h2><p class="nota">${sofer ? 'Asistentul găsește cursa și pregătește pasul.' : 'Asistentul completează comanda, recepția sau registrul.'} Dumneavoastră verificați și confirmați.</p>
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
  app.innerHTML = `<div class="alarme"><div id="fara-net" class="alarma"${FARA_NET ? '' : ' hidden'}><span>Fără legătură cu serverul. Vedeți ultimele date primite.</span></div>${baza === 'fisa' ? '' : avertisment()}</div><header class="sus">${inapoi ? `<button class="inapoi" data-mergi="${inapoi}" aria-label="Înapoi">${ic('inapoi')}</button><div><h1>${esc(titlu)}</h1></div>` : `<div>${logo()}</div>`}${FILE[eu.rol].some(f => f[0] === 'comenzi') ? `<button class="clopot" id="clopot" aria-label="${n ? n + ' de rezolvat' : 'Nimic de rezolvat'}">${ic('clopot')}${n ? `<b>${n}</b>` : ''}</button>` : ''}${baza === 'fisa' ? '' : `<a class="eu" href="#fisa" aria-label="Contul meu și fișa postului">${esc(initiale(eu.nume))}</a>`}</header>${corp}
<nav aria-label="Meniu"><span class="doar">${logo(false)}</span>${FILE[eu.rol].map(f => `<a href="#${f[0]}"${f[0] === 'noua' ? ' class="plus"' : ''}${f[0] === baza ? ' aria-current="page"' : ''}>${ic(f[1] === 'Curse' ? 'curse' : f[0])}<span>${f[1]}</span>${f[0] === 'comenzi' && n ? `<b aria-label="${n} de rezolvat">${n}</b>` : ''}</a>`).join('')}</nav>`;
  const acum = S.cine + baza, e = [...document.querySelectorAll('.corp,.corp>*')];
  if (acum === ultim.split('|')[0]) e.forEach((x, i) => { if (!x.classList.contains('dreapta') || acum + '|' + ec + arg === ultim) x.scrollTop = poz[i] || 0; });
  app.classList.toggle('nou', acum !== ultim.split('|')[0]);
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
const intra = async t => { S.t = t; S.ciorne = {}; S.db = null; S.santier = ''; fara(); S.filtru = 'active'; ALEGE = null; const x = await cere('citeste'); primeste(x); location.hash = FILE[om().rol][0][0]; arata(); stareNotificari(); };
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
  if (d.f) { S.filtru = d.f; S.card = ''; return arata(); }
  if (b.id === 'clopot') { const m = S.db.comenzi.some(x => vad(x) && !incheiat(x) && asteapta(x)); fara(); S.santier = ''; S.filtru = !m && (S.db.beton || []).some(x => !gataB(x) && asteaptaB(x)) ? 'beton' : 'active'; S.card = m && om().rol !== 'Șofer' ? 'mele' : ''; return mergi('comenzi'); }
  if (d.card) { const x = d.card; if (x === 'gata') { S.filtru = 'incheiate'; S.card = ''; } else { S.card = x === 'toate' || (S.card === x && S.filtru === 'active' && ruta().baza === 'comenzi') ? '' : x; S.filtru = 'active'; } return mergi('comenzi'); }
  if (d.sapt) { S.sapt = d.sapt === '0' ? (S.sapt ? '' : luni()) : S.sapt ? luni(+d.sapt, S.sapt) : luni(); return arata(); }
  if (d.grup) { S.grup = d.grup; return arata(); }
  if (d.pliaza) { S.inchise = S.inchise.includes(d.pliaza) ? S.inchise.filter(x => x !== d.pliaza) : [...S.inchise, d.pliaza]; return arata(); }
  if (d.sant) { fara(); S.santier = d.sant; S.filtru = 'active'; return mergi('comenzi'); }
  if (b.id === 'f-filtre') { S.filtre = !S.filtre; if (!S.filtre) S.furnizor = ''; return arata(); }
  if (b.id === 'fara-filtre') { fara(); S.santier = ''; return arata(); }
  if (b.id === 'exporta') return exporta();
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
  if (x.id === 'f-furnizor') { S.furnizor = x.value; return arata(); }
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
    uita('n-'); delete NOTE.noua; S.filtru = 'active'; S.santier = ''; fara();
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
