// ═══════════════════════════════════════════════
//  MONEYTRACKER v2.0 — core.js
//  by @dafiqelhaq
//  Smart finance app: rule-based AI, dark/light theme,
//  offline-first, edit/delete, net worth,
//  bill reminders, heatmap, share, CSV import
// ═══════════════════════════════════════════════

const APP_VERSION = 'v2.0.2';
const APP_AUTHOR  = '@dafiqelhaq';

// ── MOBILE / ANDROID DETECTION ───────────────────
const IS_ANDROID = /Android/i.test(navigator.userAgent);
const IS_MOBILE  = IS_ANDROID
  || /iPhone|iPad|iPod/i.test(navigator.userAgent)
  || (screen.width <= 768)
  || (window.innerWidth > 0 && window.innerWidth <= 768);

// Inject mobile CSS override early — before DOM loads
// This ensures sidebar is never shown on mobile regardless of CSS load order
(function(){
  const s = document.createElement('style');
  s.id = 'mobile-override';
  if(IS_MOBILE){
    s.textContent = [
      '.app-layout{grid-template-columns:1fr!important}',
      '.sidebar{display:none!important}',
      '.mobile-nav{display:block!important}',
      '.main-content{padding:12px 14px 90px!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;overflow-x:hidden!important}',
      '.two-col,.three-col{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))!important}',
      '.form-grid{grid-template-columns:1fr!important}',
      '.pl-grid{grid-template-columns:1fr!important}',
      'html,body{overflow-x:hidden!important;max-width:100%!important}',
    ].join('');
  }
  // Always add safe defaults
  s.textContent += '*{box-sizing:border-box}img,canvas,table{max-width:100%}';
  document.head.appendChild(s);
})();


// ── THEME ────────────────────────────────────────
function getTheme(){ return localStorage.getItem('mt_theme')||'dark'; }
function setTheme(t){ localStorage.setItem('mt_theme',t); applyTheme(t); }
function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t==='light'?'light':'');
  document.querySelectorAll('.theme-toggle').forEach(btn=>{
    btn.className='theme-toggle '+(t==='light'?'light':'dark');
  });
}
function toggleTheme(){
  const next = getTheme()==='dark'?'light':'dark';
  setTheme(next);
}

// ── I18N ─────────────────────────────────────────
const LANG = {
  en:{
    money:'MONEY',tracker:'TRACKER',
    dashboard:'Dashboard',input:'Input',scan:'Scan',
    statistics:'Statistics',report:'Report',journal:'Journal',
    spreadsheet:'Spreadsheet',settings:'Settings',about:'About',
    wallet:'Wallets',budget:'Budget',debt:'Debt',recurring:'Recurring',
    search:'Search',coach:'Finance Tips',
    addUser:'Add User',enterUsername:'Enter username',create:'Create',cancel:'Cancel',
    title:'Title',amount:'Amount (Rp)',category:'Category',type:'Type',
    expense:'Expense',income:'Income',submit:'Save',uploadFile:'Upload File',
    scanInvoice:'Scan Invoice',submitAsIncome:'Save as Income',
    submitAsExpense:'Save as Expense',aiExtracted:'✨ AI Extracted',
    scanHint:'Upload receipt or photo — AI will extract data automatically.',
    titleReq:'Please enter a title',amountReq:'Please enter an amount',
    saved:'Transaction saved!',scanDone:'Scan complete!',scanFail:'Scan failed',
    totalIncome:'Total Income',totalExpense:'Total Expense',balance:'Balance',
    today:'Today',thisWeek:'This Week',thisMonth:'This Month',thisYear:'This Year',allTime:'All Time',
    barChart:'Bar',pieChart:'Pie',lineChart:'Line',tableView:'Table',
    recentTx:'Recent Transactions',expenseByCategory:'Expense by Category',
    monthlyOverview:'Monthly Overview',aiAnalysis:'AI Analysis',
    download:'Download',downloadPDF:'Download PDF',downloadXLSX:'Download Excel',
    downloadPNG:'Download Image',downloadWord:'Download Word',
    downloadReadable:'Readable Format',downloadFormal:'Formal Format',
    simpleJournal:'Simple Ledger',doubleEntry:'Double-Entry',
    date:'Date',description:'Description',debit:'Debit',credit:'Credit',
    balance2:'Balance',ref:'Ref',account:'Account',
    noTx:'No transactions yet',noData:'No data',
    back:'← Back',settings_title:'Settings',
    pin:'PIN Lock',pinEnter:'Enter PIN',pinSet:'Set PIN',pinConfirm:'Confirm PIN',
    pinEnable:'Enable PIN Lock',pinChange:'Change PIN',pinWrong:'Wrong PIN!',
    pinMismatch:'PINs do not match!',
    walletName:'Wallet Name',walletType:'Wallet Type',addWallet:'Add Wallet',
    transfer:'Transfer',fromWallet:'From',toWallet:'To',transferAmt:'Amount',
    setBudget:'Set Budget',budgetLimit:'Monthly Limit',
    debtName:'Person Name',debtAmt:'Amount',debtNote:'Note',
    iOwe:'I Owe',theyOwe:'They Owe Me',markPaid:'Mark Paid',
    addRecurring:'Add Recurring',frequency:'Frequency',nextDate:'Next Date',
    daily:'Daily',weekly:'Weekly',monthly:'Monthly',yearly:'Yearly',
    searchPlaceholder:'Search transactions...',filter:'Filter',
    askCoach:'Ask anything about your finances...',
    editProfile:'Edit Profile',changePhoto:'Change Photo',changeUsername:'Change Username',
    language:'Language',exportAccount:'Export My Data',importAccount:'Import Data',
    deleteUser:'Delete User',switchUser:'Switch User',
    processed:'Processed',rows:'rows',reorganize:'AI Reorganize',uploadSS:'Upload Excel/CSV',
    support:'Support Creator',feedback:'Send Feedback',
    madeBy:'Made by',contactMe:'Contact Me',followIG:'Follow on Instagram',
    netWorth:'Net Worth',totalAssets:'Total Assets',totalDebt:'Total Debt',
    heatmap:'Spending Heatmap',share:'Share',importCSV:'Import CSV',
    billReminder:'Bill Reminders',online:'Online',offline:'Offline',
    offlineFeature:'Not available offline — please check your connection.',
    personal:'Personal',formal:'Formal / Organization',
    orgName:'Organization Name',orgEmail:'Email',orgAddress:'Address',orgContact:'Contact',
    editTx:'Edit Transaction',deleteTx:'Delete Transaction',confirmDelete:'Delete this transaction?',
    backupAuto:'Auto Backup',lastBackup:'Last Backup',
    coverPage:'Cover Page',summaryAuto:'Auto Summary',
    walletFilter:'Filter by Wallet',allWallets:'All Wallets',
  },
  id:{
    money:'UANG',tracker:'TRACKER',
    dashboard:'Dasbor',input:'Input',scan:'Scan',
    statistics:'Statistik',report:'Laporan',journal:'Jurnal',
    spreadsheet:'Spreadsheet',settings:'Pengaturan',about:'Tentang',
    wallet:'Dompet',budget:'Anggaran',debt:'Hutang',recurring:'Rutin',
    search:'Cari',coach:'Tips Keuangan',
    addUser:'Tambah Pengguna',enterUsername:'Masukkan nama',create:'Buat',cancel:'Batal',
    title:'Judul',amount:'Jumlah (Rp)',category:'Kategori',type:'Tipe',
    expense:'Pengeluaran',income:'Pemasukan',submit:'Simpan',uploadFile:'Unggah File',
    scanInvoice:'Scan Faktur',submitAsIncome:'Simpan sbg Pemasukan',
    submitAsExpense:'Simpan sbg Pengeluaran',aiExtracted:'✨ Data dari AI',
    scanHint:'Unggah struk atau foto — AI akan mengekstrak data otomatis.',
    titleReq:'Masukkan judul transaksi',amountReq:'Masukkan jumlah',
    saved:'Transaksi tersimpan!',scanDone:'Scan selesai!',scanFail:'Scan gagal',
    totalIncome:'Total Pemasukan',totalExpense:'Total Pengeluaran',balance:'Saldo',
    today:'Hari Ini',thisWeek:'Minggu Ini',thisMonth:'Bulan Ini',thisYear:'Tahun Ini',allTime:'Semua',
    barChart:'Batang',pieChart:'Lingkaran',lineChart:'Garis',tableView:'Tabel',
    recentTx:'Transaksi Terbaru',expenseByCategory:'Pengeluaran per Kategori',
    monthlyOverview:'Ringkasan Bulanan',aiAnalysis:'Analisis AI',
    download:'Download',downloadPDF:'Download PDF',downloadXLSX:'Download Excel',
    downloadPNG:'Download Gambar',downloadWord:'Download Word',
    downloadReadable:'Format Readable',downloadFormal:'Format Formal',
    simpleJournal:'Buku Kas',doubleEntry:'Jurnal Berpasangan',
    date:'Tanggal',description:'Keterangan',debit:'Debit',credit:'Kredit',
    balance2:'Saldo',ref:'Ref',account:'Akun',
    noTx:'Belum ada transaksi',noData:'Tidak ada data',
    back:'← Kembali',settings_title:'Pengaturan',
    pin:'Kunci PIN',pinEnter:'Masukkan PIN',pinSet:'Buat PIN',pinConfirm:'Konfirmasi PIN',
    pinEnable:'Aktifkan Kunci PIN',pinChange:'Ganti PIN',pinWrong:'PIN salah!',
    pinMismatch:'PIN tidak cocok!',
    walletName:'Nama Dompet',walletType:'Tipe Dompet',addWallet:'Tambah Dompet',
    transfer:'Transfer',fromWallet:'Dari',toWallet:'Ke',transferAmt:'Jumlah',
    setBudget:'Atur Anggaran',budgetLimit:'Batas Bulanan',
    debtName:'Nama Orang',debtAmt:'Jumlah',debtNote:'Catatan',
    iOwe:'Saya Hutang',theyOwe:'Mereka Hutang ke Saya',markPaid:'Tandai Lunas',
    addRecurring:'Tambah Rutin',frequency:'Frekuensi',nextDate:'Tanggal Berikutnya',
    daily:'Harian',weekly:'Mingguan',monthly:'Bulanan',yearly:'Tahunan',
    searchPlaceholder:'Cari transaksi...',filter:'Filter',
    askCoach:'Tanya apa saja tentang keuanganmu...',
    editProfile:'Edit Profil',changePhoto:'Ganti Foto',changeUsername:'Ganti Username',
    language:'Bahasa',exportAccount:'Ekspor Data Saya',importAccount:'Impor Data',
    deleteUser:'Hapus Pengguna',switchUser:'Ganti Pengguna',
    processed:'Diproses',rows:'baris',reorganize:'Susun ulang AI',uploadSS:'Unggah Excel/CSV',
    support:'Dukung Kreator',feedback:'Kirim Masukan',
    madeBy:'Dibuat oleh',contactMe:'Hubungi Saya',followIG:'Ikuti di Instagram',
    netWorth:'Kekayaan Bersih',totalAssets:'Total Aset',totalDebt:'Total Hutang',
    heatmap:'Peta Pengeluaran',share:'Bagikan',importCSV:'Import CSV',
    billReminder:'Pengingat Tagihan',online:'Online',offline:'Offline',
    offlineFeature:'Tidak tersedia offline — periksa koneksimu.',
    personal:'Personal',formal:'Formal / Lembaga',
    orgName:'Nama Lembaga',orgEmail:'Email',orgAddress:'Alamat',orgContact:'Kontak',
    editTx:'Edit Transaksi',deleteTx:'Hapus Transaksi',confirmDelete:'Hapus transaksi ini?',
    backupAuto:'Backup Otomatis',lastBackup:'Backup Terakhir',
    coverPage:'Halaman Cover',summaryAuto:'Ringkasan Otomatis',
    walletFilter:'Filter Dompet',allWallets:'Semua Dompet',
  }
};
function getLang(){ return localStorage.getItem('mt_lang')||'id'; }
function setLang(l){ localStorage.setItem('mt_lang',l); location.reload(); }
function t(k){ return (LANG[getLang()]||LANG.id)[k]||k; }

// ── USERS ─────────────────────────────────────────
function getUsers(){ return JSON.parse(localStorage.getItem('mt_users')||'[]'); }
function saveUsers(u){ localStorage.setItem('mt_users',JSON.stringify(u)); }
function getActiveUser(){ return localStorage.getItem('mt_active')||null; }
function setActiveUser(u){ localStorage.setItem('mt_active',u); }
function createUser(username, userType='personal'){
  const users=getUsers();
  if(users.find(u=>u.username===username)) return false;
  users.push({ username, userType, created:new Date().toISOString(), avatar:username[0].toUpperCase(), photo:null, orgName:'', orgEmail:'', orgAddress:'', orgContact:'' });
  saveUsers(users); return true;
}
function getActiveUserObj(){
  const users=getUsers();
  return users.find(u=>u.username===getActiveUser())||null;
}
function userKey(sub){ return `mt_${getActiveUser()}_${sub}`; }
function requireUser(){ if(!getActiveUser()){ location.href='index.html'; } }

// ── TRANSACTIONS ──────────────────────────────────
function getTx(){ return JSON.parse(localStorage.getItem(userKey('tx'))||'[]'); }
function saveTx(tx){ localStorage.setItem(userKey('tx'),JSON.stringify(tx)); }
function addTx(tx){
  const txs=getTx();
  txs.push({ id:Date.now(), date:tx.date||new Date().toISOString(), ...tx });
  saveTx(txs);
}
function updateTx(id, data){
  const txs=getTx();
  const i=txs.findIndex(t=>t.id===id);
  if(i>-1){ txs[i]={...txs[i],...data}; saveTx(txs); return true; }
  return false;
}
function deleteTx(id){
  saveTx(getTx().filter(t=>t.id!==id));
}

// ── WALLETS ───────────────────────────────────────
const WALLET_COLORS=['#D4956A','#5fba7d','#6aadd4','#a87dd4','#e07070','#d4c96a','#7dd4b0','#f0936e'];
const WALLET_GRADIENTS=[
  'linear-gradient(135deg,#D4956A,#c67c3a)',
  'linear-gradient(135deg,#5fba7d,#3d9e5f)',
  'linear-gradient(135deg,#6aadd4,#3a7aad)',
  'linear-gradient(135deg,#a87dd4,#7a3aad)',
  'linear-gradient(135deg,#e07070,#b03a3a)',
  'linear-gradient(135deg,#d4c96a,#a89e3a)',
];
const DEFAULT_WALLETS=[
  { id:'cash',  name:'Cash',  icon:'💵', color:WALLET_COLORS[0], gradient:WALLET_GRADIENTS[0], type:'cash' },
  { id:'bank',  name:'Bank',  icon:'🏦', color:WALLET_COLORS[1], gradient:WALLET_GRADIENTS[1], type:'bank' },
  { id:'gopay', name:'GoPay', icon:'📱', color:WALLET_COLORS[2], gradient:WALLET_GRADIENTS[2], type:'ewallet' },
];
function getWallets(){
  const s=localStorage.getItem(userKey('wallets'));
  return s?JSON.parse(s):JSON.parse(JSON.stringify(DEFAULT_WALLETS));
}
function saveWallets(w){ localStorage.setItem(userKey('wallets'),JSON.stringify(w)); }
function getWalletBalance(walletId){
  return getTx().filter(t=>t.walletId===walletId)
    .reduce((s,t)=>t.type==='income'?s+t.amount:s-t.amount,0);
}
function getTotalBalance(){ return getWallets().reduce((s,w)=>s+getWalletBalance(w.id),0); }
function getWalletById(id){ return getWallets().find(w=>w.id===id)||null; }

// Transfer between wallets
function doWalletTransfer(fromId, toId, amount, note=''){
  if(!fromId||!toId||fromId===toId||!amount) return false;
  const ts=new Date().toISOString();
  const ref='TRF'+Date.now();
  addTx({ title:`Transfer → ${getWalletById(toId)?.name||toId}`, amount, category:'Transfer', type:'expense', walletId:fromId, note:`Ref: ${ref}. ${note}`, date:ts, isTransfer:true, transferRef:ref });
  addTx({ title:`Transfer ← ${getWalletById(fromId)?.name||fromId}`, amount, category:'Transfer', type:'income', walletId:toId, note:`Ref: ${ref}. ${note}`, date:ts, isTransfer:true, transferRef:ref });
  return true;
}

// ── CATEGORIES ────────────────────────────────────
const DEFAULT_CATS=['Food','Transport','Shopping','Health','Bills','Entertainment','Salary','Freelance'];
const CAT_ICONS={ Food:'🍜',Transport:'🚌',Shopping:'🛍️',Health:'💊',Bills:'⚡',Entertainment:'🎬',Salary:'💼',Freelance:'💻',Transfer:'🔄',Other:'📌' };
const PIE_COLORS=['#D4956A','#5fba7d','#e07070','#6aadd4','#b07dd4','#d4c96a','#7dd4b0','#d46a8f'];
function getCats(){ const s=localStorage.getItem(userKey('cats')); return s?JSON.parse(s):[...DEFAULT_CATS]; }
function saveCats(c){ localStorage.setItem(userKey('cats'),JSON.stringify(c)); }
function addCatGlobal(n){ const c=getCats(); if(!c.includes(n)){c.push(n);saveCats(c);} }
function catIcon(cat,type){ return type==='income'?'💰':(CAT_ICONS[cat]||'📌'); }

// ── BUDGET ────────────────────────────────────────
function getBudgets(){ return JSON.parse(localStorage.getItem(userKey('budgets'))||'{}'); }
function saveBudgets(b){ localStorage.setItem(userKey('budgets'),JSON.stringify(b)); }

// ── DEBT ──────────────────────────────────────────
function getDebts(){ return JSON.parse(localStorage.getItem(userKey('debts'))||'[]'); }
function saveDebts(d){ localStorage.setItem(userKey('debts'),JSON.stringify(d)); }
function getTotalDebt(){
  return getDebts().filter(d=>!d.paid&&d.direction==='iOwe').reduce((s,d)=>s+d.amount,0);
}

// ── RECURRING ─────────────────────────────────────
function getRecurring(){ return JSON.parse(localStorage.getItem(userKey('recurring'))||'[]'); }
function saveRecurring(r){ localStorage.setItem(userKey('recurring'),JSON.stringify(r)); }
function processRecurring(){
  const list=getRecurring(); let added=0;
  const today=new Date().toDateString();
  list.forEach(r=>{
    if(!r.active) return;
    const next=new Date(r.nextDate);
    if(next<=new Date()&&r.lastRun!==today){
      addTx({ title:r.title, amount:r.amount, category:r.category, type:r.type, walletId:r.walletId, note:'Auto — recurring' });
      const d=new Date(r.nextDate);
      if(r.freq==='daily') d.setDate(d.getDate()+1);
      else if(r.freq==='weekly') d.setDate(d.getDate()+7);
      else if(r.freq==='monthly') d.setMonth(d.getMonth()+1);
      else if(r.freq==='yearly') d.setFullYear(d.getFullYear()+1);
      r.nextDate=d.toISOString(); r.lastRun=today; added++;
    }
  });
  if(added) saveRecurring(list);
  return added;
}
function getBillReminders(){
  // Returns recurring items due in next 3 days
  const now=new Date();
  return getRecurring().filter(r=>{
    if(!r.active) return false;
    const d=new Date(r.nextDate);
    const diff=(d-now)/(1000*60*60*24);
    return diff>=0&&diff<=3;
  });
}

// ── SETTINGS ──────────────────────────────────────
function getSettings(){ return JSON.parse(localStorage.getItem(userKey('settings'))||'{}'); }
function saveSetting(k,v){ const s=getSettings(); s[k]=v; localStorage.setItem(userKey('settings'),JSON.stringify(s)); }

// ── PIN ───────────────────────────────────────────
function getPIN(){ return localStorage.getItem(userKey('pin'))||null; }
function setPIN(p){ localStorage.setItem(userKey('pin'),p); }
function isPINEnabled(){ return getSettings().pinEnabled===true&&!!getPIN(); }
function checkPINSession(){ return sessionStorage.getItem('mt_pin_ok')==='1'; }
function setPINSession(){ sessionStorage.setItem('mt_pin_ok','1'); }

function showPINLock(mode='enter', onSuccess=null, onCancel=null){
  let entered='';
  const overlay=document.createElement('div');
  overlay.className='pin-overlay';
  // Only show cancel button when setting PIN (not when entering PIN to unlock)
  const showCancel = mode==='set' || onCancel!==null;
  overlay.innerHTML=`
    <div class="pin-logo"><span class="gold">MONEY</span> <span style="color:var(--txt)">TRACKER</span></div>
    <div style="font-size:13px;font-weight:700;color:var(--txt-m)" id="pin-label">${mode==='set'?t('pinSet'):t('pinEnter')}</div>
    <div class="pin-dots">
      <div class="pin-dot" id="pd0"></div><div class="pin-dot" id="pd1"></div>
      <div class="pin-dot" id="pd2"></div><div class="pin-dot" id="pd3"></div>
    </div>
    <div class="pin-error" id="pin-err"></div>
    <div class="pin-pad">
      ${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>`<button class="pin-key${k===''?' invisible':''}" onclick="pinKey('${k}')">${k}</button>`).join('')}
    </div>
    ${showCancel?`<button onclick="cancelPIN()" style="margin-top:16px;background:transparent;border:1px solid var(--border);border-radius:50px;padding:10px 28px;color:var(--txt-m);font-size:13px;font-weight:700;cursor:pointer;font-family:var(--font-body)">${t('cancel')}</button>`:''}
    <div class="app-footer" style="margin-top:12px">MoneyTracker ${APP_VERSION} · by ${APP_AUTHOR}</div>`;
  document.body.appendChild(overlay);
  window.cancelPIN=()=>{ overlay.remove(); if(onCancel) onCancel(); };
  let confirmPin='';
  window.pinKey=(key)=>{
    if(key==='') return;
    if(key==='⌫'){ entered=entered.slice(0,-1); }
    else if(entered.length<4){ entered+=key; }
    for(let i=0;i<4;i++) document.getElementById('pd'+i).classList.toggle('filled',i<entered.length);
    if(entered.length===4){
      setTimeout(()=>{
        if(mode==='enter'){
          if(entered===getPIN()){ setPINSession(); overlay.remove(); onSuccess&&onSuccess(); }
          else{ document.getElementById('pin-err').textContent=t('pinWrong'); entered=''; for(let i=0;i<4;i++) document.getElementById('pd'+i).classList.remove('filled'); }
        } else if(mode==='set'){
          if(!confirmPin){ confirmPin=entered; entered=''; document.getElementById('pin-label').textContent=t('pinConfirm'); for(let i=0;i<4;i++) document.getElementById('pd'+i).classList.remove('filled'); }
          else if(entered===confirmPin){ setPIN(entered); saveSetting('pinEnabled',true); setPINSession(); overlay.remove(); onSuccess&&onSuccess(); toast('✅ PIN set!','success'); }
          else{ document.getElementById('pin-err').textContent=t('pinMismatch'); entered=''; confirmPin=''; for(let i=0;i<4;i++) document.getElementById('pd'+i).classList.remove('filled'); }
        }
      },200);
    }
  };
}
function requirePIN(onOk){ if(!isPINEnabled()||checkPINSession()){ onOk(); return; } showPINLock('enter',onOk); }

// ── ONLINE / OFFLINE ──────────────────────────────
let _wasOnline=navigator.onLine;
function isOnline(){ return navigator.onLine; }
function requireOnline(cb){
  if(!isOnline()){ toast('⚠️ '+t('offlineFeature'),'error'); return false; }
  cb(); return true;
}
function initConnBadge(){
  const badge=document.getElementById('conn-badge');
  if(!badge) return;
  function update(){
    const on=navigator.onLine;
    badge.className='conn-badge '+(on?'online':'offline');
    badge.innerHTML=`<div class="conn-dot"></div>${on?t('online'):t('offline')}`;
    if(on!==_wasOnline){
      _wasOnline=on;
      showConnToast(on);
    }
  }
  update();
  window.addEventListener('online',update);
  window.addEventListener('offline',update);
}
function showConnToast(isOnline){
  let el=document.getElementById('_conn-toast');
  if(!el){ el=document.createElement('div'); el.id='_conn-toast'; el.className='conn-toast'; document.body.appendChild(el); }
  el.innerHTML=(isOnline?'🟢 ':'🔴 ')+(isOnline?t('online'):t('offline'));
  el.classList.add('show');
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),3000);
}

// ── FORMAT ────────────────────────────────────────
function rpFmt(n){ return 'Rp '+Number(n||0).toLocaleString('id-ID'); }
function rpInput(el){ const raw=el.value.replace(/[^\d]/g,''); el.value=raw?parseInt(raw).toLocaleString('id-ID'):''; }
function rpParse(s){ return parseInt((s||'').replace(/[^\d]/g,''))||0; }
function fmtDate(iso){ return new Date(iso).toLocaleDateString(getLang()==='id'?'id-ID':'en-GB',{day:'2-digit',month:'short',year:'numeric'}); }
function fmtDateShort(iso){ return new Date(iso).toLocaleDateString(getLang()==='id'?'id-ID':'en-GB',{day:'2-digit',month:'short'}); }
const MONTHS_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_ID=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function monthName(i){ return getLang()==='id'?MONTHS_ID[i]:MONTHS_EN[i]; }

// ── FILTER ────────────────────────────────────────
function filterTxByTime(txs,period,from,to){
  const now=new Date();
  return txs.filter(tx=>{
    const d=new Date(tx.date);
    if(period==='today') return d.toDateString()===now.toDateString();
    if(period==='week'){ const s=new Date(now); s.setDate(now.getDate()-now.getDay()); s.setHours(0,0,0,0); return d>=s; }
    if(period==='month') return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();
    if(period==='year') return d.getFullYear()===now.getFullYear();
    if(period==='custom'&&from&&to) return d>=new Date(from)&&d<=new Date(to+'T23:59:59');
    return true;
  });
}
function filterTxByWallet(txs, walletId){
  if(!walletId||walletId==='all') return txs;
  return txs.filter(t=>t.walletId===walletId);
}

// ── TOAST ─────────────────────────────────────────
function toast(msg,type='info'){
  let el=document.getElementById('_toast');
  if(!el){ el=document.createElement('div'); el.id='_toast'; el.className='toast'; document.body.appendChild(el); }
  el.textContent=msg; el.className=`toast ${type} show`;
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),3200);
}

// ── MODAL ─────────────────────────────────────────
function showModal(html, onClose){
  const ov=document.createElement('div'); ov.className='overlay-bg'; ov.id='_modal';
  ov.innerHTML=`<div class="modal-box">${html}</div>`;
  ov.addEventListener('click',e=>{ if(e.target===ov){ closeModal(); onClose&&onClose(); } });
  document.body.appendChild(ov);
}
function closeModal(){ const m=document.getElementById('_modal'); if(m) m.remove(); }

// ── EDIT / DELETE TRANSACTION ─────────────────────
function showEditTxModal(txId){
  const tx=getTx().find(t=>t.id===txId); if(!tx) return;
  const cats=getCats();
  const wallets=getWallets();
  const lang=getLang();
  showModal(`
    <div style="font-size:16px;font-weight:900;color:var(--txt);margin-bottom:16px">✏️ ${t('editTx')}</div>
    <div class="field-group"><label class="field-label">${t('title')}</label>
      <input class="field-input" id="etx-title" value="${tx.title.replace(/"/g,'&quot;')}"></div>
    <div class="field-group"><label class="field-label">${t('amount')}</label>
      <input class="field-input" id="etx-amount" oninput="rpInput(this)" value="${tx.amount.toLocaleString('id-ID')}"></div>
    <div class="field-group"><label class="field-label">${t('type')}</label>
      <select class="field-input" id="etx-type">
        <option value="expense"${tx.type==='expense'?' selected':''}>${t('expense')}</option>
        <option value="income"${tx.type==='income'?' selected':''}>${t('income')}</option>
      </select></div>
    <div class="field-group"><label class="field-label">${t('category')}</label>
      <select class="field-input" id="etx-cat">
        ${cats.map(c=>`<option${c===tx.category?' selected':''}>${c}</option>`).join('')}
      </select></div>
    <div class="field-group"><label class="field-label">${t('wallet')}</label>
      <select class="field-input" id="etx-wallet">
        ${wallets.map(w=>`<option value="${w.id}"${w.id===tx.walletId?' selected':''}>${w.icon} ${w.name}</option>`).join('')}
      </select></div>
    <div class="field-group"><label class="field-label">${t('date')}</label>
      <input class="field-input" id="etx-date" type="date" value="${tx.date?tx.date.split('T')[0]:''}"></div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn btn-gold" style="flex:1" onclick="saveEditTx(${txId})">${t('submit')}</button>
      <button class="btn btn-red" onclick="confirmDeleteTx(${txId})">🗑</button>
      <button class="btn btn-ghost" onclick="closeModal()">${t('cancel')}</button>
    </div>`);
}
function saveEditTx(id){
  const title=document.getElementById('etx-title')?.value?.trim();
  const amount=rpParse(document.getElementById('etx-amount')?.value);
  const type=document.getElementById('etx-type')?.value;
  const category=document.getElementById('etx-cat')?.value;
  const walletId=document.getElementById('etx-wallet')?.value;
  const date=document.getElementById('etx-date')?.value;
  if(!title||!amount){ toast(t('titleReq'),'error'); return; }
  updateTx(id,{title,amount,type,category,walletId,date:date?new Date(date).toISOString():undefined});
  closeModal(); toast('✅ '+t('saved'),'success');
  if(typeof renderPage==='function') renderPage();
}
function confirmDeleteTx(id){
  if(confirm(t('confirmDelete'))){ deleteTx(id); closeModal(); toast('🗑 Deleted','info'); if(typeof renderPage==='function') renderPage(); }
}

// ── SHARE TRANSACTION AS IMAGE ─────────────────────
function shareTxAsImage(tx){
  const canvas=document.createElement('canvas');
  canvas.width=600; canvas.height=320;
  const ctx=canvas.getContext('2d');
  // bg
  ctx.fillStyle=getTheme()==='light'?'#f0ebe4':'#252525';
  ctx.beginPath(); ctx.roundRect(0,0,600,320,24); ctx.fill();
  // accent bar
  ctx.fillStyle=tx.type==='income'?'#5fba7d':'#e07070';
  ctx.fillRect(0,0,6,320);
  // logo
  ctx.fillStyle='#D4956A';
  ctx.font='bold 13px sans-serif'; ctx.fillText('MONEYTRACKER',28,36);
  // icon
  ctx.font='48px serif'; ctx.fillText(catIcon(tx.category,tx.type),28,100);
  // title
  ctx.fillStyle=getTheme()==='light'?'#1a1a1a':'#ffffff';
  ctx.font='bold 28px sans-serif'; ctx.fillText(tx.title.substring(0,28),28,150);
  // amount
  ctx.fillStyle=tx.type==='income'?'#5fba7d':'#e07070';
  ctx.font='bold 38px monospace';
  ctx.fillText((tx.type==='income'?'+ ':' - ')+rpFmt(tx.amount),28,205);
  // category & date
  ctx.fillStyle=getTheme()==='light'?'#666':'#999';
  ctx.font='16px sans-serif'; ctx.fillText(`${tx.category} · ${fmtDate(tx.date)}`,28,245);
  // watermark
  ctx.fillStyle='#D4956A'; ctx.font='italic 12px sans-serif'; ctx.fillText('by @dafiqelhaq',28,290);
  // share
  canvas.toBlob(blob=>{
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=`tx_${tx.title.replace(/\s/g,'_')}.png`; a.click();
    toast('🖼 '+t('share'),'success');
  });
}

// ── HEATMAP ────────────────────────────────────────
// heatMode: '30d' | '12m' | 'year'
function buildHeatmap(containerId, txs, heatMode){
  const el=document.getElementById(containerId); if(!el) return;
  const mode=heatMode||localStorage.getItem('mt_heatmode')||'30d';
  localStorage.setItem('mt_heatmode',mode);
  const lang=getLang();
  const isDark=getTheme()!=='light';
  const empty=isDark?'#2a2a2a':'#e8e2db';
  const lvlColors=['rgba(212,149,106,.15)','rgba(212,149,106,.35)','rgba(212,149,106,.6)','#D4956A'];
  const MODES=[['30d',lang==='id'?'30 Hari':'30 Days'],['12m',lang==='id'?'12 Bulan':'12 Months'],['year',lang==='id'?'Tahun Ini':'This Year']];
  const tabs=`<div style="display:flex;gap:6px;margin-bottom:12px">${MODES.map(([k,l])=>`<button onclick="buildHeatmap('${containerId}',window._hmTxs||[],'${k}')" style="padding:5px 12px;border-radius:20px;border:none;cursor:pointer;font-size:11px;font-weight:800;font-family:var(--font-body);background:${mode===k?'var(--gold)':'var(--bg3)'};color:${mode===k?'#fff':'var(--txt-m)'}">${l}</button>`).join('')}</div>`;

  let html='';
  const spending={};

  if(mode==='30d'){
    // daily heatmap for past 30 days
    txs.filter(t=>t.type==='expense').forEach(t=>{
      const k=new Date(t.date).toDateString();
      spending[k]=(spending[k]||0)+t.amount;
    });
    const maxSpend=Math.max(...Object.values(spending),1);
    const now=new Date();
    const dayLabels=lang==='id'?['Min','Sen','Sel','Rab','Kam','Jum','Sab']:['Su','Mo','Tu','We','Th','Fr','Sa'];
    const days=[]; for(let i=29;i>=0;i--){const d=new Date(now);d.setDate(now.getDate()-i);days.push(d);}
    // pad start
    const firstDow=days[0].getDay();
    const cells=[...Array(firstDow).fill(null),...days];
    html=`
      <div class="heatmap-days">${dayLabels.map(d=>`<div class="heatmap-day-label">${d}</div>`).join('')}</div>
      <div class="heatmap-grid" style="grid-template-columns:repeat(7,1fr)">
        ${cells.map(d=>{
          if(!d) return `<div class="heatmap-cell" style="background:transparent;border:none"></div>`;
          const sp=spending[d.toDateString()]||0;
          const lvl=sp===0?-1:Math.min(3,Math.floor((sp/maxSpend)*4));
          const bg=lvl<0?empty:lvlColors[lvl];
          return `<div class="heatmap-cell" style="background:${bg}" title="${d.toLocaleDateString(lang==='id'?'id-ID':'en-GB')} · ${sp?rpFmt(sp):'Rp 0'}"></div>`;
        }).join('')}
      </div>`;

  } else if(mode==='12m'){
    // monthly bar blocks for past 12 months
    const now=new Date();
    const months=[];
    for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push(d);}
    months.forEach(d=>{
      const k=`${d.getFullYear()}-${d.getMonth()}`;
      txs.filter(t=>t.type==='expense').forEach(t=>{
        const td=new Date(t.date);
        if(td.getMonth()===d.getMonth()&&td.getFullYear()===d.getFullYear())
          spending[k]=(spending[k]||0)+t.amount;
      });
    });
    const maxSpend=Math.max(...Object.values(spending),1);
    const shortMon=lang==='id'
      ?['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des']
      :['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    html=`<div style="display:flex;gap:4px;align-items:flex-end;height:80px;padding-bottom:20px;position:relative">
      ${months.map(d=>{
        const k=`${d.getFullYear()}-${d.getMonth()}`;
        const sp=spending[k]||0;
        const pct=Math.max(4,(sp/maxSpend)*100);
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;height:100%;justify-content:flex-end">
          <div style="width:100%;background:var(--gold);border-radius:4px 4px 0 0;height:${pct}%;opacity:${sp?'1':'.18'};transition:height .3s" title="${rpFmt(sp)}"></div>
          <div style="font-size:9px;color:var(--txt-m);margin-top:2px;font-weight:700">${shortMon[d.getMonth()]}</div>
        </div>`;
      }).join('')}
    </div>`;

  } else {
    // year view: all weeks of current year
    txs.filter(t=>t.type==='expense').forEach(t=>{
      const k=new Date(t.date).toDateString();
      spending[k]=(spending[k]||0)+t.amount;
    });
    const maxSpend=Math.max(...Object.values(spending),1);
    const now=new Date();
    const yearStart=new Date(now.getFullYear(),0,1);
    const days=[];
    for(let d=new Date(yearStart);d<=now;d.setDate(d.getDate()+1)) days.push(new Date(d));
    const firstDow=yearStart.getDay();
    const cells=[...Array(firstDow).fill(null),...days];
    const dayLabels=lang==='id'?['Min','Sen','Sel','Rab','Kam','Jum','Sab']:['Su','Mo','Tu','We','Th','Fr','Sa'];
    html=`
      <div class="heatmap-days">${dayLabels.map(d=>`<div class="heatmap-day-label">${d}</div>`).join('')}</div>
      <div class="heatmap-grid">
        ${cells.map(d=>{
          if(!d) return `<div class="heatmap-cell" style="background:transparent;border:none"></div>`;
          const sp=spending[d.toDateString()]||0;
          const lvl=sp===0?-1:Math.min(3,Math.floor((sp/maxSpend)*4));
          const bg=lvl<0?empty:lvlColors[lvl];
          return `<div class="heatmap-cell" style="background:${bg}" title="${d.toLocaleDateString(lang==='id'?'id-ID':'en-GB')} · ${sp?rpFmt(sp):''}"></div>`;
        }).join('')}
      </div>`;
  }
  // store txs for tab switching
  window._hmTxs=txs;
  el.innerHTML=tabs+html;
}

// ── NET WORTH ──────────────────────────────────────
function getNetWorth(){
  const assets=getTotalBalance();
  const debt=getTotalDebt();
  return { assets, debt, net:assets-debt };
}

// ── CSV IMPORT ─────────────────────────────────────
function parseCSVImport(text){
  const lines=text.trim().split('\n');
  const headers=lines[0].split(',').map(h=>h.trim().toLowerCase().replace(/"/g,''));
  const results=[];
  for(let i=1;i<lines.length;i++){
    const vals=lines[i].match(/(".*?"|[^,]+)/g)||[];
    const row={};
    headers.forEach((h,j)=>{ row[h]=(vals[j]||'').replace(/"/g,'').trim(); });
    // try to normalize
    const amount=parseFloat(row.amount||row.jumlah||row.debit||row.credit||'0');
    if(!amount) continue;
    const type=(row.type||row.tipe||'').toLowerCase()==='income'?'income':'expense';
    results.push({
      title:row.title||row.judul||row.description||row.keterangan||'Import',
      amount:Math.abs(amount),
      category:row.category||row.kategori||'Other',
      type,
      walletId:getWallets()[0]?.id||'cash',
      date:row.date||row.tanggal||new Date().toISOString(),
      note:'Imported from CSV'
    });
  }
  return results;
}

// ── BACKUP ─────────────────────────────────────────
function autoBackup(){
  const last=localStorage.getItem('mt_last_backup');
  const now=Date.now();
  if(last&&(now-parseInt(last))<7*24*60*60*1000) return; // once a week
  exportAccountJSON(true); // silent
  localStorage.setItem('mt_last_backup',String(now));
}
function exportAccountJSON(silent=false){
  const user=getActiveUser();
  const data={user,version:APP_VERSION,transactions:getTx(),categories:getCats(),wallets:getWallets(),budgets:getBudgets(),debts:getDebts(),recurring:getRecurring(),exported:new Date().toISOString()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`moneytracker_${user}_${new Date().toISOString().split('T')[0]}.json`; a.click();
  if(!silent) toast('✅ Exported!','success');
}
function importAccountJSON(file){
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const data=JSON.parse(e.target.result);
      if(data.transactions) saveTx(data.transactions);
      if(data.categories) saveCats(data.categories);
      if(data.wallets) saveWallets(data.wallets);
      if(data.budgets) saveBudgets(data.budgets);
      if(data.debts) saveDebts(data.debts);
      if(data.recurring) saveRecurring(data.recurring);
      toast(`✅ Imported ${(data.transactions||[]).length} tx!`,'success');
      setTimeout(()=>location.reload(),1200);
    }catch{ toast('❌ Invalid file','error'); }
  };
  reader.readAsText(file);
}

// ── AUTO-CATEGORIZE (keyword engine) ──────────────
const CAT_RULES = [
  { cat:'Food',      kw:['makan','food','resto','restaurant','cafe','kafe','warung','nasi','soto','bakso','mie','coffee','kopi','boba','pizza','burger','ayam','seafood','sushi','indomie','grab food','gofood','shopeefood','dinner','lunch','breakfast'] },
  { cat:'Transport', kw:['grab','gojek','ojek','taxi','taksi','bus','kereta','train','bensin','bbm','parkir','toll','tol','uber','indomaret transport','angkot','mrt','lrt','km','km/h','spbu','pertamina','shell','fuel','flight','pesawat','tiket'] },
  { cat:'Shopping',  kw:['belanja','shop','toko','market','indomaret','alfamart','supermarket','hypermart','carrefour','giant','lottemart','tokopedia','shopee','lazada','blibli','beli','purchase','clothes','baju','sepatu','tas','elektronik'] },
  { cat:'Health',    kw:['dokter','doctor','klinik','clinic','rumah sakit','hospital','apotek','pharmacy','obat','medicine','vitamin','gym','fitness','kesehatan','health','dental','gigi','lab','check up','puskesmas'] },
  { cat:'Bills',     kw:['listrik','electricity','pln','air','water','pdam','wifi','internet','telkom','indihome','firstmedia','speedy','pulsa','paket data','tagihan','bill','cicilan','kredit','credit','asuransi','insurance','sewa','rent','kos','iuran','pbb'] },
  { cat:'Entertainment', kw:['hiburan','entertainment','bioskop','cinema','movie','film','netflix','spotify','youtube','game','gaming','konser','concert','wisata','travel','hotel','liburan','vacation','buku','book'] },
  { cat:'Salary',    kw:['gaji','salary','payroll','upah','honorarium','thr','bonus gaji'] },
  { cat:'Freelance', kw:['freelance','proyek','project','klien','client','komisi','commission','fee','jasa','service fee','transfer masuk','payment received'] },
  { cat:'Investment',kw:['investasi','invest','saham','stock','reksa dana','mutual fund','deposito','tabungan','saving','crypto','bitcoin','emas','gold','obligasi','bond'] },
  { cat:'Transfer',  kw:['transfer','pindah','moving','topup','top up','tarik','withdraw','setor'] },
];

function autoCategorize(title){
  if(!title) return 'Other';
  const lower=title.toLowerCase();
  for(const rule of CAT_RULES){
    if(rule.kw.some(k=>lower.includes(k))) return rule.cat;
  }
  return 'Other';
}

// ── CHARTS ────────────────────────────────────────
function buildBarChart(id, txs){
  const el=document.getElementById(id); if(!el) return;
  const now=new Date(); const bars=[];
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(),now.getMonth()-i,1);
    const m=d.getMonth(),y=d.getFullYear();
    const f=(type)=>txs.filter(tx=>{const td=new Date(tx.date);return tx.type===type&&td.getMonth()===m&&td.getFullYear()===y;}).reduce((s,tx)=>s+tx.amount,0);
    bars.push({label:monthName(m),inc:f('income'),exp:f('expense')});
  }
  const maxV=Math.max(...bars.map(b=>Math.max(b.inc,b.exp)),1);
  el.innerHTML=bars.map(b=>`
    <div class="bar-group">
      <div class="bar-wrap">
        <div class="bar income" style="height:${Math.max(3,(b.inc/maxV)*100)}px" title="${rpFmt(b.inc)}"></div>
        <div class="bar expense" style="height:${Math.max(3,(b.exp/maxV)*100)}px" title="${rpFmt(b.exp)}"></div>
      </div>
      <span class="bar-lbl">${b.label}</span>
    </div>`).join('');
}
function buildPieChart(svgId, legendId, txs){
  const cats={};
  txs.filter(t=>t.type==='expense'&&t.category!=='Transfer').forEach(t=>{cats[t.category]=(cats[t.category]||0)+t.amount;});
  const total=Object.values(cats).reduce((s,v)=>s+v,0)||1;
  const entries=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,8);

  // Use canvas for reliable rendering
  const svgEl=document.getElementById(svgId);
  if(svgEl){
    // Replace SVG with canvas
    const canvas=document.createElement('canvas');
    canvas.width=200; canvas.height=200;
    canvas.style.cssText='width:110px;height:110px;flex-shrink:0;';
    canvas.id=svgId+'_canvas';
    svgEl.parentNode.replaceChild(canvas, svgEl);
    
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,200,200);
    
    if(!entries.length){
      ctx.fillStyle=getTheme()==='light'?'#e8e2db':'#2a2a2a';
      ctx.beginPath(); ctx.arc(100,100,90,0,Math.PI*2); ctx.fill();
    } else {
      let angle=-Math.PI/2; // start from top
      entries.forEach(([cat,val],i)=>{
        const slice=(val/total)*Math.PI*2;
        ctx.beginPath();
        ctx.moveTo(100,100);
        ctx.arc(100,100,90,angle,angle+slice);
        ctx.closePath();
        ctx.fillStyle=PIE_COLORS[i%PIE_COLORS.length];
        ctx.fill();
        ctx.strokeStyle='#ffffff';
        ctx.lineWidth=2;
        ctx.stroke();
        angle+=slice;
      });
      // center hole for donut effect
      ctx.beginPath(); ctx.arc(100,100,38,0,Math.PI*2);
      ctx.fillStyle=getTheme()==='light'?'#ffffff':'#252525';
      ctx.fill();
    }
  }
  
  if(document.getElementById(legendId))
    document.getElementById(legendId).innerHTML=entries.length
      ?entries.map(([cat,val],i)=>`
        <div class="pie-leg-item">
          <div class="legend-dot" style="background:${PIE_COLORS[i%PIE_COLORS.length]}"></div>
          <span>${cat}</span>
          <span class="pie-leg-pct">${Math.round(val/total*100)}%</span>
        </div>`).join('')
      :`<div style="color:var(--txt-m);font-size:12px">${t('noData')}</div>`;
}
function buildLineChart(canvasId, txs){
  const canvas=document.getElementById(canvasId); if(!canvas) return;
  const ctx=canvas.getContext('2d');
  const now=new Date(); const pts=[];
  for(let i=29;i>=0;i--){ const d=new Date(now); d.setDate(now.getDate()-i); const day=d.toDateString(); const dayTx=txs.filter(tx=>new Date(tx.date).toDateString()===day); const bal=dayTx.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0)-dayTx.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0); pts.push(bal); }
  const run=[]; let sum=0; for(const p of pts){sum+=p;run.push(sum);}
  const W=canvas.width,H=canvas.height,pad=12;
  const minV=Math.min(...run),maxV=Math.max(...run,1);
  ctx.clearRect(0,0,W,H);
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'rgba(212,149,106,.3)'); grad.addColorStop(1,'rgba(212,149,106,0)');
  ctx.beginPath(); run.forEach((v,i)=>{const x=pad+(W-pad*2)*(i/(run.length-1||1));const y=H-pad-(H-pad*2)*((v-minV)/(maxV-minV||1));i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});
  ctx.lineTo(W-pad,H-pad); ctx.lineTo(pad,H-pad); ctx.closePath(); ctx.fillStyle=grad; ctx.fill();
  ctx.beginPath(); run.forEach((v,i)=>{const x=pad+(W-pad*2)*(i/(run.length-1||1));const y=H-pad-(H-pad*2)*((v-minV)/(maxV-minV||1));i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});
  ctx.strokeStyle='#D4956A'; ctx.lineWidth=2; ctx.stroke();
}

// ── EXPORT / DOWNLOAD ─────────────────────────────
function _loadHtml2Canvas(cb){
  if(typeof html2canvas!=='undefined'){ cb(); return; }
  const s=document.createElement('script');
  s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
  s.onload=cb; document.head.appendChild(s);
}

function downloadPNG(elementId, filename='chart.png'){
  const el=document.getElementById(elementId);
  if(!el){ toast('Element not found','error'); return; }
  _loadHtml2Canvas(()=>_doPNG(el, filename));
}

function _doPNG(el, fn){
  // Always white background for export (A4 style)
  const origBg=el.style.background;
  const origColor=el.style.color;
  // Wrap in a white container for capture
  const wrapper=document.createElement('div');
  wrapper.style.cssText='position:fixed;top:-9999px;left:-9999px;background:#ffffff;padding:32px;width:794px;min-height:200px;font-family:Nunito,sans-serif;color:#1a1a1a;box-sizing:border-box;';
  // Clone element into white wrapper
  const clone=el.cloneNode(true);
  // Force light colors on clone
  clone.style.background='#ffffff';
  clone.style.color='#1a1a1a';
  clone.querySelectorAll('*').forEach(node=>{
    const cs=getComputedStyle(node);
    // Fix invisible text
    if(cs.color==='rgb(255, 255, 255)'||node.style.color==='#fff'||node.style.color==='white')
      node.style.color='#1a1a1a';
    if(cs.backgroundColor==='rgb(37, 37, 37)'||cs.backgroundColor==='rgb(26, 26, 26)')
      node.style.backgroundColor='#f8f8f8';
    if(cs.backgroundColor==='rgb(46, 46, 46)')
      node.style.backgroundColor='#eeeeee';
  });
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);
  
  html2canvas(wrapper,{
    backgroundColor:'#ffffff',
    scale:2,
    useCORS:true,
    logging:false,
    width:794,
    onclone:(doc)=>{
      // ensure all text visible on white
      doc.querySelectorAll('*').forEach(n=>{
        const s=n.style;
        if(s.color==='rgb(255,255,255)'||s.color==='#fff') s.color='#1a1a1a';
      });
    }
  }).then(canvas=>{
    wrapper.remove();
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png',1.0);
    a.download=fn;
    a.click();
    toast('✅ PNG downloaded!','success');
  }).catch(e=>{ wrapper.remove(); toast('❌ Download failed: '+e.message,'error'); });
}

// Download a chart as a styled A4 financial report PNG
function downloadChartReportPNG(chartIds, title, subtitle, filename){
  _loadHtml2Canvas(()=>_doReportPNG(chartIds, title, subtitle, filename));
}

function _doReportPNG(chartIds, title, subtitle, filename){
  const u=getActiveUserObj();
  const lang=getLang();
  const txs=getTx();
  const inc=txs.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const exp=txs.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const bal=inc-exp;
  
  const wrapper=document.createElement('div');
  wrapper.style.cssText=`position:fixed;top:-9999px;left:-9999px;background:#ffffff;width:794px;min-height:1123px;font-family:'Nunito',sans-serif;color:#1a1a1a;box-sizing:border-box;`;
  
  // Header
  const header=document.createElement('div');
  header.style.cssText='background:#1a2a1a;color:#fff;padding:32px 40px;';
  header.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div>
        <div style="font-size:11px;letter-spacing:3px;color:rgba(255,255,255,.6);text-transform:uppercase;margin-bottom:6px">FINANCIAL REPORT</div>
        <div style="font-size:26px;font-weight:900;letter-spacing:1px;color:#D4956A">${u?.orgName||u?.username||'MoneyTracker'}</div>
        ${u?.orgAddress?`<div style="font-size:11px;color:rgba(255,255,255,.6);margin-top:4px">${u.orgAddress}</div>`:''}
        ${u?.orgEmail?`<div style="font-size:11px;color:rgba(255,255,255,.6)">${u.orgEmail}</div>`:''}
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:rgba(255,255,255,.5)">${title}</div>
        <div style="font-size:13px;font-weight:800;color:rgba(255,255,255,.8);margin-top:4px">${subtitle}</div>
        <div style="font-size:10px;color:rgba(255,255,255,.4);margin-top:8px">${lang==='id'?'Dibuat':'Generated'}: ${new Date().toLocaleDateString(lang==='id'?'id-ID':'en-GB',{day:'2-digit',month:'long',year:'numeric'})}</div>
      </div>
    </div>`;
  
  // Summary row
  const summary=document.createElement('div');
  summary.style.cssText='display:flex;gap:0;border-bottom:3px solid #D4956A;';
  const sumItems=[
    {label:lang==='id'?'Total Pemasukan':'Total Income',val:rpFmt(inc),color:'#2d7a4f'},
    {label:lang==='id'?'Total Pengeluaran':'Total Expense',val:rpFmt(exp),color:'#b03a3a'},
    {label:lang==='id'?'Saldo Bersih':'Net Balance',val:rpFmt(bal),color:bal>=0?'#2d7a4f':'#b03a3a'},
  ];
  summary.innerHTML=sumItems.map(s=>`<div style="flex:1;padding:16px 20px;border-right:1px solid #e8e8e8">
    <div style="font-size:10px;font-weight:800;color:#888;text-transform:uppercase;letter-spacing:.8px;margin-bottom:4px">${s.label}</div>
    <div style="font-size:18px;font-weight:900;color:${s.color};font-family:monospace">${s.val}</div>
  </div>`).join('').replace(/border-right:1px solid #e8e8e8;(?=[^<]*<\/div>\s*$)/,'');
  
  wrapper.appendChild(header);
  wrapper.appendChild(summary);
  
  // Charts section
  const chartsArea=document.createElement('div');
  chartsArea.style.cssText='padding:24px 32px;';
  
  // Clone charts
  chartIds.forEach(id=>{
    const orig=document.getElementById(id);
    if(!orig) return;
    const cl=orig.cloneNode(true);
    cl.style.background='#f9f9f9';
    cl.style.border='1px solid #e8e8e8';
    cl.style.borderRadius='12px';
    cl.style.marginBottom='20px';
    cl.style.padding='16px';
    cl.style.color='#1a1a1a';
    // fix dark text
    cl.querySelectorAll('*').forEach(n=>{
      if(['#fff','white','rgb(255,255,255)'].includes(n.style.color)) n.style.color='#1a1a1a';
      if(['#252525','#1a1a1a','rgb(37,37,37)','rgb(26,26,26)'].includes(n.style.background)) n.style.background='#f0f0f0';
    });
    chartsArea.appendChild(cl);
  });
  
  // P&L table
  const plDiv=document.createElement('div');
  plDiv.style.cssText='border:1px solid #e8e8e8;border-radius:12px;overflow:hidden;margin-bottom:20px;';
  const catExp={};
  txs.filter(t=>t.type==='expense').forEach(t=>{catExp[t.category]=(catExp[t.category]||0)+t.amount;});
  const catInc={};
  txs.filter(t=>t.type==='income').forEach(t=>{catInc[t.category]=(catInc[t.category]||0)+t.amount;});
  plDiv.innerHTML=`
    <div style="background:#f5f5f5;padding:12px 16px;font-size:12px;font-weight:900;color:#1a1a1a;border-bottom:1px solid #e8e8e8;text-transform:uppercase;letter-spacing:.8px">
      ${lang==='id'?'Laporan Laba Rugi':'Profit & Loss Statement'}
    </div>
    <div style="padding:16px">
      <div style="font-size:13px;font-weight:900;color:#2d7a4f;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #e8e8e8">${lang==='id'?'PEMASUKAN':'INCOME'}</div>
      ${Object.entries(catInc).map(([c,v])=>`<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;border-bottom:1px solid #f5f5f5"><span>${c}</span><span style="font-family:monospace;font-weight:700">+${rpFmt(v)}</span></div>`).join('')}
      <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;font-weight:900;border-top:2px solid #1a1a1a;margin-top:6px"><span>${lang==='id'?'Total Pemasukan':'Total Income'}</span><span style="font-family:monospace;color:#2d7a4f">+${rpFmt(inc)}</span></div>
      <div style="font-size:13px;font-weight:900;color:#b03a3a;margin:14px 0 8px;padding-bottom:6px;border-bottom:1px solid #e8e8e8">${lang==='id'?'PENGELUARAN':'EXPENSES'}</div>
      ${Object.entries(catExp).map(([c,v])=>`<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;border-bottom:1px solid #f5f5f5"><span>${c}</span><span style="font-family:monospace;font-weight:700">${rpFmt(v)}</span></div>`).join('')}
      <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;font-weight:900;border-top:2px solid #1a1a1a;margin-top:6px"><span>${lang==='id'?'Total Pengeluaran':'Total Expenses'}</span><span style="font-family:monospace;color:#b03a3a">${rpFmt(exp)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:12px 16px;margin-top:12px;background:${bal>=0?'#f0fff4':'#fff0f0'};border-radius:8px;font-size:15px;font-weight:900"><span>${lang==='id'?'Profit / (Rugi)':'Profit / (Loss)'}</span><span style="font-family:monospace;color:${bal>=0?'#2d7a4f':'#b03a3a'}">${bal>=0?'+':''}${rpFmt(bal)}</span></div>
    </div>`;
  chartsArea.appendChild(plDiv);
  
  // Footer
  const foot=document.createElement('div');
  foot.style.cssText='padding:12px 32px;border-top:2px solid #D4956A;background:#fafafa;display:flex;justify-content:space-between;align-items:center;';
  foot.innerHTML=`<span style="font-size:10px;color:#888;font-family:monospace">MoneyTracker v2.0 · by @dafiqelhaq</span><span style="font-size:10px;color:#888">${new Date().toLocaleDateString()}</span>`;
  
  wrapper.appendChild(chartsArea);
  wrapper.appendChild(foot);
  document.body.appendChild(wrapper);
  
  setTimeout(()=>{
    html2canvas(wrapper,{
      backgroundColor:'#ffffff',
      scale:2,
      useCORS:true,
      logging:false,
      width:794,
    }).then(canvas=>{
      wrapper.remove();
      const a=document.createElement('a');
      a.href=canvas.toDataURL('image/png',1.0);
      a.download=filename||'financial_report.png';
      a.click();
      toast('✅ Report PNG downloaded!','success');
    }).catch(e=>{ wrapper.remove(); toast('❌ Failed: '+e.message,'error'); });
  }, 300);
}
function downloadCSV(txs,filename='transactions.csv'){
  const header='Date,Title,Category,Type,Wallet,Amount\n';
  const rows=txs.map(t=>`${fmtDate(t.date)},"${t.title}","${t.category}",${t.type},"${getWalletById(t.walletId)?.name||t.walletId||''}",${t.amount}`).join('\n');
  const blob=new Blob([header+rows],{type:'text/csv'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  toast('✅ CSV downloaded!','success');
}
function downloadXLSX(txs, filename='transactions.xlsx', format='readable'){
  const load=()=>_doXLSX(txs,filename,format);
  if(typeof XLSX==='undefined'){const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=load;document.head.appendChild(s);}else{load();}
}
function _doXLSX(txs, filename, format){
  const u=getActiveUserObj();
  const wb=XLSX.utils.book_new();
  if(format==='formal'){
    // Cover sheet
    const coverData=[
      [u?.orgName||u?.username||'MoneyTracker Report'],
      [u?.orgAddress||''],
      [u?.orgEmail||''],
      [''],
      ['FINANCIAL REPORT'],
      [`Generated: ${new Date().toLocaleDateString()}`],
      [`Total Transactions: ${txs.length}`],
      [''],
      ['Date','Title','Category','Type','Wallet','Amount (IDR)'],
      ...txs.map(t=>[fmtDate(t.date),t.title,t.category,t.type,getWalletById(t.walletId)?.name||'',t.amount])
    ];
    const ws=XLSX.utils.aoa_to_sheet(coverData);
    ws['!cols']=[{wch:20},{wch:30},{wch:15},{wch:10},{wch:15},{wch:18}];
    XLSX.utils.book_append_sheet(wb,ws,'Report');
    // Summary sheet
    const inc=txs.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const exp=txs.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    const sumData=[['SUMMARY'],['Total Income',inc],['Total Expense',exp],['Net Balance',inc-exp]];
    XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(sumData),'Summary');
  } else {
    const data=txs.map(t=>({
      '📅 Date':fmtDate(t.date),
      '📝 Title':t.title,
      '🏷 Category':t.category,
      '↕ Type':t.type==='income'?'⬆ Income':'⬇ Expense',
      '💳 Wallet':getWalletById(t.walletId)?.name||'',
      '💰 Amount':'Rp '+t.amount.toLocaleString('id-ID')
    }));
    const ws=XLSX.utils.json_to_sheet(data);
    ws['!cols']=[{wch:18},{wch:30},{wch:15},{wch:12},{wch:15},{wch:20}];
    XLSX.utils.book_append_sheet(wb,ws,'Transactions');
  }
  XLSX.writeFile(wb,filename);
  toast('✅ Excel downloaded!','success');
}
function downloadPDF(){ window.print(); toast('💡 Use Print → Save as PDF','info'); }

// ── ONBOARDING ────────────────────────────────────
function showOnboarding(){
  if(localStorage.getItem('mt_onboarded')==='1') return;
  const lang=getLang();
  const steps=[
    { emoji:'👋', title:lang==='id'?'Selamat Datang!':'Welcome!', desc:lang==='id'?'MoneyTracker membantu kamu mencatat dan menganalisis keuangan dengan mudah dan cerdas.':'MoneyTracker helps you track and analyze your finances easily and smartly.' },
    { emoji:'💳', title:lang==='id'?'Multi-Wallet':'Multi-Wallet', desc:lang==='id'?'Kelola semua dompetmu — Cash, Bank, GoPay, OVO, Dana — dalam satu tempat.':'Manage all your wallets — Cash, Bank, GoPay, OVO, Dana — in one place.' },
    { emoji:'💡', title:lang==='id'?'Smart Tips':'Smart Tips', desc:lang==='id'?'Analisis otomatis dari data transaksimu: tips tabungan, peringatan budget, dan proyeksi keuangan — tanpa internet.':'Auto-analysis from your transaction data: savings tips, budget alerts, and financial projections — fully offline.' },
    { emoji:'📊', title:lang==='id'?'Laporan Lengkap':'Full Reports', desc:lang==='id'?'Download laporan dalam format PDF, Excel (Readable & Formal), atau gambar PNG kapan saja.':'Download reports as PDF, Excel (Readable & Formal), or PNG image anytime.' },
    { emoji:'🔒', title:lang==='id'?'Aman & Private':'Safe & Private', desc:lang==='id'?'Semua data tersimpan di perangkatmu. Tidak ada server, tidak ada cloud — 100% privat.':'All data stored on your device. No server, no cloud — 100% private.' },
  ];
  let step=0;
  const ov=document.createElement('div'); ov.className='overlay-bg'; ov.id='_onboard';
  function render(){
    const s=steps[step];
    ov.innerHTML=`<div class="modal-box" style="text-align:center">
      <div style="text-align:right;margin-bottom:8px">
        <button onclick="skipOnboard()" style="background:none;border:none;font-size:12px;color:var(--txt-m);cursor:pointer;font-weight:700;font-family:var(--font-body)">Skip →</button>
      </div>
      <div class="onboard-emoji">${s.emoji}</div>
      <div class="onboard-title">${s.title}</div>
      <div class="onboard-desc">${s.desc}</div>
      <div class="onboard-dots">${steps.map((_,i)=>`<div class="onboard-dot${i===step?' active':''}"></div>`).join('')}</div>
      <div style="display:flex;gap:8px">
        ${step>0?`<button class="btn btn-ghost" style="flex:1" onclick="onboardPrev()">←</button>`:''}
        <button class="btn btn-gold" style="flex:2" onclick="onboardNext()">${step===steps.length-1?(lang==='id'?'Mulai! 🚀':'Start! 🚀'):(lang==='id'?'Lanjut →':'Next →')}</button>
      </div>
    </div>`;
  }
  window.onboardNext=()=>{ if(step<steps.length-1){step++;render();}else{skipOnboard();} };
  window.onboardPrev=()=>{ if(step>0){step--;render();} };
  window.skipOnboard=()=>{ localStorage.setItem('mt_onboarded','1'); ov.remove(); };
  render();
  document.body.appendChild(ov);
}

// ── DISCLAIMER + USER TYPE SETUP ──────────────────

// ── UPDATE ANNOUNCEMENT ──────────────────────────
function showUpdateAnnouncement(){
  const key='mt_announced_v2.0.2';
  if(localStorage.getItem(key)==='1') return;
  const lang=getLang();
  const ov=document.createElement('div'); ov.className='overlay-bg'; ov.id='_update-announce';
  const changes_id=`
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;text-align:left">
      <div style="font-size:11px;font-weight:800;color:var(--txt-m);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px">Yang baru di v2.0.2 ✨</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🎨 <strong>Light mode</strong> — teks sekarang terbaca dengan benar</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">📱 <strong>Layout mobile</strong> — tampilan pas di semua ukuran HP</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🗑️ <strong>Hapus wallet</strong> — tombol delete lebih mudah ditekan</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🔐 <strong>PIN</strong> — sekarang bisa di-cancel saat setup</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">👤 <strong>Hapus user</strong> — semua data benar-benar terhapus permanen</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🌐 <strong>Versi Web</strong> — tersedia di browser, gratis selamanya</div>
    </div>`;
  const changes_en=`
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;text-align:left">
      <div style="font-size:11px;font-weight:800;color:var(--txt-m);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px">What's new in v2.0.2 ✨</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🎨 <strong>Light mode</strong> — text now readable correctly</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">📱 <strong>Mobile layout</strong> — fits all screen sizes properly</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🗑️ <strong>Delete wallet</strong> — delete button easier to tap</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🔐 <strong>PIN</strong> — can now be cancelled during setup</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">👤 <strong>Delete user</strong> — all data permanently wiped</div>
      <div style="font-size:13px;color:var(--txt);line-height:1.6">🌐 <strong>Web version</strong> — available in browser, free forever</div>
    </div>`;
  ov.innerHTML=`<div class="modal-box">
    <div class="modal-logo"><span class="gold">MONEY</span> <span style="color:var(--txt)">TRACKER</span></div>
    <div class="modal-ver">${APP_VERSION} · by ${APP_AUTHOR}</div>
    <div style="font-size:15px;font-weight:900;color:var(--gold);margin:12px 0 16px;text-align:center">${lang==='id'?'Update tersedia! 🎉':'Update available! 🎉'}</div>
    ${lang==='id'?changes_id:changes_en}
    <button class="btn btn-gold btn-full" onclick="document.getElementById('_update-announce').remove()">${lang==='id'?'Keren, siap! 🚀':'Awesome, let\'s go! 🚀'}</button>
  </div>`;
  document.body.appendChild(ov);
  localStorage.setItem(key,'1');
}

function showDisclaimer(){
  if(localStorage.getItem('mt_disclaimer_done')==='1'){ showUpdateAnnouncement(); showOnboarding(); return; }
  const lang=getLang();
  const ov=document.createElement('div'); ov.className='overlay-bg'; ov.id='_disclaimer';
  ov.innerHTML=`<div class="modal-box">
    <div class="modal-logo"><span class="gold">MONEY</span> <span style="color:var(--txt)">TRACKER</span></div>
    <div class="modal-ver">${APP_VERSION} · by ${APP_AUTHOR}</div>
    <div style="font-size:13px;color:var(--txt-m);line-height:1.8;margin-bottom:16px">
      ${lang==='id'
        ?'Aplikasi ini <strong style="color:var(--txt)">100% GRATIS</strong> — tidak ada biaya tersembunyi, berlangganan, atau pembayaran. Data tersimpan di perangkatmu secara privat. Dibuat dengan ❤️ oleh Dafiq untuk membantu mengelola keuangan pribadimu.'
        :'This app is <strong style="color:var(--txt)">100% FREE</strong> — no hidden fees, subscriptions, or payments. Data is stored privately on your device. Built with ❤️ by Dafiq to help you manage personal finances.'
      }
    </div>
    <div style="display:flex;gap:10px;margin-bottom:14px">
      <a href="https://instagram.com/dafiqelhaq" target="_blank" style="flex:1;display:flex;align-items:center;gap:6px;padding:8px 10px;background:var(--bg3);border-radius:10px;text-decoration:none;font-size:11px;font-weight:700;color:var(--txt)">📱 Instagram</a>
      <a href="https://saweria.co/dafiqelhaq" target="_blank" style="flex:1;display:flex;align-items:center;gap:6px;padding:8px 10px;background:var(--bg3);border-radius:10px;text-decoration:none;font-size:11px;font-weight:700;color:var(--txt)">☕ Saweria</a>
      <a href="mailto:dafiqelhaq11@gmail.com" style="flex:1;display:flex;align-items:center;gap:6px;padding:8px 10px;background:var(--bg3);border-radius:10px;text-decoration:none;font-size:11px;font-weight:700;color:var(--txt)">📧 Email</a>
    </div>
    <label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:12px;font-weight:700;color:var(--txt-m);cursor:pointer">
      <input type="checkbox" id="dont-show-disc" style="accent-color:var(--gold)">
      ${lang==='id'?'Jangan tampilkan lagi':'Don\'t show again'}
    </label>
    <button class="btn btn-gold btn-full" onclick="closeDisc()">${lang==='id'?'Ayo Mulai! 🚀':'Let\'s Go! 🚀'}</button>
    <div class="app-footer" style="opacity:.4;margin-top:12px">MoneyTracker ${APP_VERSION} · by ${APP_AUTHOR}</div>
  </div>`;
  document.body.appendChild(ov);
  window.closeDisc=()=>{
    if(document.getElementById('dont-show-disc')?.checked) localStorage.setItem('mt_disclaimer_done','1');
    ov.remove();
    showUpdateAnnouncement();
    showOnboarding();
  };
}

// ── UI BUILDERS ───────────────────────────────────
function footer(){ return `<div class="app-footer">MoneyTracker ${APP_VERSION} · by ${APP_AUTHOR}</div>`; }

function buildSidebar(active){
  const user=getActiveUser();
  const rawUsers=getUsers();
  const users=rawUsers.map(u=>typeof u==='string'?{username:u,userType:'personal',avatar:u[0]?.toUpperCase()||'?',photo:null}:u);
  const u=users.find(x=>x.username===user);
  const lang=getLang(); const theme=getTheme();
  const nav=[
    {href:'dashboard.html',icon:'🏠',key:'dashboard'},
    {href:'input.html',icon:'✏️',key:'input'},
    {href:'scan.html',icon:'📷',key:'scan'},
    {href:'statistics.html',icon:'📈',key:'statistics'},
    {href:'budget.html',icon:'🎯',key:'budget'},
    {href:'coach.html',icon:'💡',key:'coach'},
    {href:'report.html',icon:'📄',key:'report'},
    {href:'journal.html',icon:'📒',key:'journal'},
    {href:'spreadsheet.html',icon:'📊',key:'spreadsheet'},
    {href:'search.html',icon:'🔍',key:'search'},
    {href:'settings.html',icon:'⚙️',key:'settings'},
    {href:'about.html',icon:'✦',key:'about'},
  ];
  const ph=lang==='id'?'Cari transaksi...':'Search transactions...';
  const photo=u?.photo?`<img src="${u.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:u?.avatar||(user&&user.length?user[0].toUpperCase():"?");
  const connBadge=`<div class="conn-badge" id="conn-badge"><div class="conn-dot"></div>${isOnline()?t('online'):t('offline')}</div>`;
  return `<aside class="sidebar">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px 12px">
      <div class="sidebar-logo"><span class="gold">MONEY</span> <span style="color:var(--txt)">TRACKER</span></div>
      <button class="theme-toggle ${theme==='light'?'light':'dark'}" onclick="toggleTheme()" title="Toggle theme">
        <div class="theme-knob">${theme==='light'?'☀️':'🌙'}</div>
      </button>
    </div>
    <div class="sb-search-wrap">
      <span class="sb-search-icon">🔍</span>
      <input class="sb-search-input" id="sb-search" type="text" placeholder="${ph}" oninput="sidebarSearch(this.value)" autocomplete="off">
      <div class="sb-search-results" id="sb-results"></div>
    </div>
    <div class="sb-divider"></div>
    ${nav.map(n=>`<a class="nav-item${n.key===active?' active':''}" href="${n.href}"><span class="nav-icon">${n.icon}</span>${t(n.key)}</a>`).join('')}
    <div class="sidebar-bottom">
      <div class="sb-divider"></div>
      ${connBadge}
      <div class="sb-divider"></div>
      ${user?`<a class="nav-item" href="settings.html">
        <div class="user-avatar" style="width:26px;height:26px;font-size:11px;flex-shrink:0">${photo}</div>
        <span style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${user}</span>
      </a>`:''
      }
      <button class="lang-btn" style="margin:4px 0;width:100%" onclick="setLang('${lang==='en'?'id':'en'}')">${lang==='en'?'🇮🇩 Bahasa ID':'🇬🇧 English'}</button>
    </div>
    ${footer()}
  </aside>`;
}

function sidebarSearch(q){
  const box=document.getElementById('sb-results'); if(!box) return;
  const lang=getLang();
  if(!q||!q.trim()){
    const recent=getTx().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
    if(!recent.length){ box.innerHTML=`<div class="sb-no-result">${lang==='id'?'Belum ada transaksi':'No transactions yet'}</div>`; return; }
    box.innerHTML=`<div class="sb-no-result" style="padding:5px 10px 3px;font-size:9px">${lang==='id'?'TERBARU:':'RECENT:'}</div>`
      +recent.map(tx=>`<div class="sb-result-item" onclick="showEditTxModal(${tx.id})">
        <span style="font-size:15px">${catIcon(tx.category,tx.type)}</span>
        <div style="flex:1;min-width:0"><div class="sb-result-title">${tx.title}</div><div class="sb-result-meta">${tx.category} · ${fmtDate(tx.date)}</div></div>
        <div class="sb-result-amt" style="color:${tx.type==='income'?'var(--green)':'var(--red)'}">${tx.type==='income'?'+':'−'}${rpFmt(tx.amount)}</div>
      </div>`).join('');
    return;
  }
  const ql=q.toLowerCase();
  const txs=getTx().filter(tx=>tx.title.toLowerCase().includes(ql)||tx.category.toLowerCase().includes(ql)||(tx.note||'').toLowerCase().includes(ql)).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,7);
  box.innerHTML=txs.length
    ?txs.map(tx=>`<div class="sb-result-item" onclick="showEditTxModal(${tx.id})">
        <span style="font-size:15px">${catIcon(tx.category,tx.type)}</span>
        <div style="flex:1;min-width:0"><div class="sb-result-title">${tx.title}</div><div class="sb-result-meta">${tx.category} · ${fmtDate(tx.date)}</div></div>
        <div class="sb-result-amt" style="color:${tx.type==='income'?'var(--green)':'var(--red)'}">${tx.type==='income'?'+':'−'}${rpFmt(tx.amount)}</div>
      </div>`).join('')
    :`<div class="sb-no-result">${lang==='id'?'Tidak ditemukan':'No results'}</div>`;
}

function buildMobileNav(active){
  const items=[
    {href:'dashboard.html',icon:'🏠',key:'dashboard'},
    {href:'input.html',icon:'✏️',key:'input'},
    {href:'scan.html',icon:'📷',key:'scan'},
    {href:'statistics.html',icon:'📈',key:'statistics'},
    {href:'settings.html',icon:'⚙️',key:'settings'},
  ];
  return `<nav class="mobile-nav"><div class="mobile-nav-inner">
    ${items.map(n=>`<a class="mob-nav-item${n.key===active?' active':''}" href="${n.href}"><span class="mob-nav-icon">${n.icon}</span><span>${t(n.key)}</span></a>`).join('')}
  </div></nav>`;
}

function buildTopbar(titleKey, showBack=false, backHref='dashboard.html'){
  const user=getActiveUser(); const rawUsers=getUsers(); const users=rawUsers.map(u=>typeof u==='string'?{username:u,userType:'personal',avatar:u[0]?.toUpperCase()||'?',photo:null}:u); const u=users.find(x=>x.username===user);
  const lang=getLang(); const theme=getTheme();
  const ph=lang==='id'?'Cari transaksi...':'Search transactions...';
  const photo=u?.photo?`<img src="${u.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:u?.avatar||(user&&user.length?user[0].toUpperCase():"?");
  return `<div class="topbar au">
    <div class="topbar-left">
      ${showBack?`<a href="${backHref}" style="color:var(--gold);font-weight:800;margin-right:8px;font-size:18px">←</a>`:''}
      <span class="page-title">${t(titleKey)}</span>
    </div>
    <div class="topbar-right">
      <div class="conn-badge" id="conn-badge-top"><div class="conn-dot"></div></div>
      <button class="theme-toggle ${theme==='light'?'light':'dark'}" onclick="toggleTheme()" title="Toggle theme" style="width:32px;height:18px">
        <div class="theme-knob" style="width:12px;height:12px;font-size:8px">${theme==='light'?'☀':'🌙'}</div>
      </button>
      <button class="lang-btn" onclick="setLang('${lang==='en'?'id':'en'}')">${lang==='en'?'🇮🇩':'🇬🇧'}</button>
      ${user?`<a class="user-chip" href="settings.html">
        <div class="user-avatar">${photo}</div>
        <span class="user-name">${user}</span>
      </a>`:''}
    </div>
  </div>
  <div class="mob-search-bar">
    <span class="mob-search-bar-icon">🔍</span>
    <input class="mob-search-bar-input" id="mob-top-search" type="text" placeholder="${ph}" oninput="mobTopSearch(this.value)" autocomplete="off">
    <div class="mob-top-results" id="mob-top-results"></div>
  </div>`;
}

function mobTopSearch(q){
  const box=document.getElementById('mob-top-results'); if(!box) return;
  const lang=getLang();
  if(!q||!q.trim()){ box.innerHTML=''; box.style.display='none'; return; }
  const ql=q.toLowerCase();
  const txs=getTx().filter(t=>t.title.toLowerCase().includes(ql)||t.category.toLowerCase().includes(ql)).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,6);
  if(!txs.length){ box.innerHTML=`<div style="padding:12px;font-size:12px;color:var(--txt-m);text-align:center">${lang==='id'?'Tidak ditemukan':'No results'}</div>`; box.style.display='block'; return; }
  box.style.display='block';
  box.innerHTML=txs.map(tx=>`
    <div onclick="showEditTxModal(${tx.id})" style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--border);cursor:pointer" onmouseover="this.style.background='var(--bg3)'" onmouseout="this.style.background=''">
      <span style="font-size:16px">${catIcon(tx.category,tx.type)}</span>
      <div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${tx.title}</div><div style="font-size:10px;color:var(--txt-m)">${tx.category} · ${fmtDate(tx.date)}</div></div>
      <div style="font-size:11px;font-weight:800;color:${tx.type==='income'?'var(--green)':'var(--red)'}">${tx.type==='income'?'+':'−'}${rpFmt(tx.amount)}</div>
    </div>`).join('');
}

function buildWalletFilter(activeWalletId, onChangeFn){
  const wallets=getWallets();
  const lang=getLang();
  return `<div class="wallet-filter-row">
    <div class="wallet-pill${!activeWalletId||activeWalletId==='all'?' active':''}" onclick="${onChangeFn}('all')">${t('allWallets')}</div>
    ${wallets.map(w=>`<div class="wallet-pill${activeWalletId===w.id?' active':''}" onclick="${onChangeFn}('${w.id}')">${w.icon} ${w.name}</div>`).join('')}
  </div>`;
}

// ── INIT ──────────────────────────────────────────
(function(){
  // Apply theme immediately
  applyTheme(getTheme());
  // Process recurring
  try{ if(getActiveUser()) processRecurring(); }catch(e){}
  // Init conn badge + sidebar search after DOM
  document.addEventListener('DOMContentLoaded',()=>{
    setTimeout(()=>{
      try{ initConnBadge(); }catch(e){}
      try{ sidebarSearch(''); }catch(e){}
      // init topbar conn badge
      const topBadge=document.getElementById('conn-badge-top');
      if(topBadge){
        function updateTop(){ const on=navigator.onLine; topBadge.className='conn-badge '+(on?'online':'offline'); topBadge.innerHTML=`<div class="conn-dot"></div>`; }
        updateTop(); window.addEventListener('online',updateTop); window.addEventListener('offline',updateTop);
      }
    },100);
  });
})();
