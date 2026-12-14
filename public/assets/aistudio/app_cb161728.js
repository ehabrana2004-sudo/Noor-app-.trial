const STORAGE_KEYS = {
  setupDone: 'noor_setup_done',
  lang: 'noor_lang',
  location: 'noor_location',
  tasbih: 'noor_tasbih_count',
  bookmarks: 'noor_bookmarks',
  lastSurah: 'noor_last_surah',
  athanNotify: 'noor_athan_notify',
};

const I18N = {
  en: {
    welcomeBadge: 'Bismillah • Welcome',
    chooseLangTitle: 'Choose Your Language',
    chooseLangSub: 'Select your preferred language for prayer times and Quran.',
    chooseLocTitle: 'Set Your Location',
    chooseLocSub: 'Used to calculate accurate daily Athan & prayer times.',
    useCurrentLoc: 'Use My Current GPS Location',
    orEnterCity: 'or choose a city',
    saveLocation: 'Continue to Prayer Times',
    brandName: 'Noor',
    heroTitle: 'Pray .. & Read',
    heroSubtitle: 'Closer to Allah ... at every moment',
    todaysPrayers: "Today's Prayer Times",
    readQuranCta: 'Read the Holy Quran',
    featQibla: 'Qibla',
    featTasbih: 'Digital Tasbih',
    featAthkar: 'Athkar & Duas',
    featSurahs: 'Quran Surahs',
    featHearQuran: 'Hear Quran',
    featCalendar: 'Hijri Calendar',
    featNames: '99 Names',
    featBookmarks: 'Bookmarks',
    featZakat: 'Zakat',
    featMosques: 'Mosques',
    playAthan: 'Preview Athan',
    featStats: 'My Stats',
    featQuranSearch: 'Quran Search', featRamadan: 'Ramadan & Fasting', featHadith: 'Hadith of the Day', featLearning: 'Kids Learning', settingsTitle: 'Athan Settings',
    surahsTitle: 'Surahs (114)',
    toggleTrans: 'Translation',
    footerNote: 'May your prayers be answered and your heart find peace.',
    footerCopy: 'Noor • Prayer & Quran',
    navHome: 'Home',
    navQuran: 'Quran',
    navAthkar: 'Athkar',
    navLocation: 'Location',
    backHome: '← Back',
    enableCompass: 'Enable Live Compass Sensor',
    prayers: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' },
  },
  ar: {
    welcomeBadge: 'بسم الله • مرحباً بك',
    chooseLangTitle: 'اختر لغتك',
    chooseLangSub: 'اختر اللغة المفضلة لمواقيت الصلاة والقرآن الكريم.',
    chooseLocTitle: 'حدد موقعك',
    chooseLocSub: 'يُستخدم لحساب مواقيت الأذان والصلاة بدقة.',
    useCurrentLoc: 'استخدام موقعي الحالي (GPS)',
    orEnterCity: 'أو اختر مدينة',
    saveLocation: 'المتابعة إلى مواقيت الصلاة',
    brandName: 'نور',
    heroTitle: 'صَلِّ .. وَاقْرَأْ',
    heroSubtitle: 'قرب من الله ... في كل وقت',
    todaysPrayers: 'مواقيت الصلاة اليوم',
    readQuranCta: 'قراءة القرآن الكريم',
    featQibla: 'القبلة',
    featTasbih: 'السبحة الإلكترونية',
    featAthkar: 'أذكار وأدعية',
    featSurahs: 'سور القرآن',
    featHearQuran: 'استماع القرآن',
    featCalendar: 'التقويم الهجري',
    featNames: 'أسماء الله الحسنى',
    featBookmarks: 'المفضلة',
    featZakat: 'حاسبة الزكاة',
    featMosques: 'المساجد القريبة',
    playAthan: 'معاينة الأذان',
    featStats: 'إحصائياتي',
    featQuranSearch: 'البحث في القرآن', featRamadan: 'رمضان والصيام', featHadith: 'حديث اليوم', featLearning: 'تعلم للأطفال', settingsTitle: 'إعدادات الأذان',
    surahsTitle: 'السور (١١٤)',
    toggleTrans: 'الترجمة',
    footerNote: 'تقبل الله صلاتكم وبارك في أوقاتكم.',
    footerCopy: 'نور • الصلاة والقرآن',
    navHome: 'الرئيسية',
    navQuran: 'القرآن',
    navAthkar: 'الأذكار',
    navLocation: 'موقعي',
    backHome: '→ رجوع',
    enableCompass: 'تفعيل مستشعر البوصلة',
    prayers: { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' },
  },
};

let state = {
  lang: localStorage.getItem(STORAGE_KEYS.lang) || 'en',
  location: JSON.parse(localStorage.getItem(STORAGE_KEYS.location) || 'null'),
  timezone: null,
  timings: null,
  countdownInterval: null,
  surahs: [],
  showTranslation: true,
  arabicFontSize: 1.8,
  tasbihCount: Number(localStorage.getItem(STORAGE_KEYS.tasbih) || 0),
  tasbihTarget: 33,
  tasbihText: '',
  athanAudio: null,
  selectedVoice: 0,
  ayahAudio: null,
  selectedAyahReciter: 'Yasser_Ad-Dussary_128kbps',
  duasCache: null,
  bookmarks: JSON.parse(localStorage.getItem('noor_bookmarks') || '[]'),
  lastSurah: Number(localStorage.getItem('noor_last_surah') || 1),
  athanNotify: localStorage.getItem('noor_athan_notify') === 'true',
  lastAlertKey: '',
  deferredPrompt: null,
  prayerLog: JSON.parse(localStorage.getItem('noor_prayer_log') || '{}'),
  athanSchedule: JSON.parse(localStorage.getItem('noor_athan_schedule') || '{"Fajr":false,"Dhuhr":false,"Asr":false,"Maghrib":false,"Isha":false}'),
  fastingLog: JSON.parse(localStorage.getItem('noor_fasting_log') || '{}'),
  taraweehLog: JSON.parse(localStorage.getItem('noor_taraweeh_log') || '{}'),
  quranSearchCache: null,
};

const ATHAN_VOICES = [
  { nameEn: 'Makkah (Al-Haram)', nameAr: 'أذان الحرم المكي', url: 'https://www.islamcan.com/audio/adhan/azan1.mp3' },
  { nameEn: 'Madinah (Al-Nabawi)', nameAr: 'أذان المسجد النبوي', url: 'https://www.islamcan.com/audio/adhan/azan2.mp3' },
  { nameEn: 'Mishary Rashid Alafasy', nameAr: 'مشاري راشد العفاسي', url: 'https://www.islamcan.com/audio/adhan/azan3.mp3' },
  { nameEn: 'Al-Aqsa Mosque', nameAr: 'أذان المسجد الأقصى', url: 'https://www.islamcan.com/audio/adhan/azan4.mp3' },
];

document.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (localStorage.getItem('noor_dark_mode') === 'true') {
    document.body.classList.add('dark-mode');
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    document.getElementById('btn-install-pwa')?.classList.remove('hidden');
  });
  initScrollAnimations();
  applyLanguage(state.lang);

  const setupDone = localStorage.getItem(STORAGE_KEYS.setupDone) === 'true';
  runSplashScreen(() => {
    if (!setupDone || !state.location) {
      showOnboarding();
    } else {
      launchApp();
    }
  });

  bindEvents();
});

function runSplashScreen(onComplete) {
  const splash = document.getElementById('splash-screen');
  if (!splash || typeof gsap === 'undefined') {
    if (splash) splash.classList.add('hidden');
    onComplete();
    return;
  }
  const tl = gsap.timeline({
    onComplete: () => {
      splash.classList.add('hidden');
      onComplete();
    },
  });
  tl.from('.splash-content', { y: 20, opacity: 0, duration: 0.65, ease: 'power3.out' })
    .to(splash, { opacity: 0, duration: 0.5, delay: 0.6, ease: 'power2.inOut' });
}

function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.fade-on-scroll').forEach((el) => {
    gsap.from(el, {
      y: 22,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });
}

function applyLanguage(lang) {
  state.lang = lang;
  localStorage.setItem(STORAGE_KEYS.lang, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
}

function showOnboarding() {
  document.getElementById('onboarding').classList.remove('hidden');
  document.getElementById('app').classList.add('hidden');
  if (typeof gsap !== 'undefined') {
    gsap.from('.onboarding-card', { y: 28, opacity: 0, duration: 0.6, ease: 'power3.out' });
  }
}

function launchApp() {
  document.getElementById('onboarding').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');

  const locLabel = state.location?.city || 'Makkah';
  document.getElementById('header-location').textContent = locLabel;

  if (typeof gsap !== 'undefined') {
    gsap.from('.hero-banner', { y: -16, opacity: 0, duration: 0.55, ease: 'power2.out' });
    gsap.from('.prayer-card-container', { y: 22, opacity: 0, duration: 0.65, delay: 0.1, ease: 'power3.out' });
  }

  fetchPrayerTimes();
  loadSurahList();
}

function bindEvents() {
  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang);
      document.getElementById('step-language').classList.remove('active');
      document.getElementById('step-location').classList.add('active');
    });
  });

  document.querySelectorAll('.chip[data-city]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('input-city').value = chip.dataset.city;
      document.getElementById('input-country').value = chip.dataset.country;
    });
  });

  document.getElementById('city-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const city = document.getElementById('input-city').value.trim();
    const country = document.getElementById('input-country').value.trim();
    if (!city || !country) return;
    saveLocationAndStart({ type: 'city', city, country });
  });

  document.getElementById('btn-geolocate').addEventListener('click', () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let city = 'Current Location';
        let countryCode = '';
        try {
          const geoRes = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${state.lang}`
          );
          const geoJson = await geoRes.json();
          city = geoJson.city || geoJson.locality || geoJson.principalSubdivision || city;
          countryCode = geoJson.countryCode || '';
        } catch {}
        saveLocationAndStart({ type: 'coords', lat, lon, city, countryCode });
      },
      () => alert('Could not get GPS location. Please enter your city.')
    );
  });

  document.querySelectorAll('.bottom-nav-item[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('btn-open-quran').addEventListener('click', () => switchTab('quran'));
  document.getElementById('nav-btn-athkar').addEventListener('click', () => openPage('athkar'));
  document.getElementById('nav-btn-location').addEventListener('click', openLocationSetup);
  document.getElementById('btn-change-loc').addEventListener('click', openLocationSetup);
  document.getElementById('btn-settings').addEventListener('click', () => openPage('settings'));

  document.getElementById('btn-toggle-lang').addEventListener('click', () => {
    applyLanguage(state.lang === 'en' ? 'ar' : 'en');
    renderPrayerCards();
  });
  document.getElementById('btn-toggle-theme').addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('noor_dark_mode', isDark);
  });
  document.getElementById('btn-install-pwa').addEventListener('click', async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    await state.deferredPrompt.userChoice;
    state.deferredPrompt = null;
    document.getElementById('btn-install-pwa').classList.add('hidden');
  });

  document.querySelectorAll('.feature-card[data-page]').forEach((card) => {
    card.addEventListener('click', () => openPage(card.dataset.page));
  });
  document.querySelectorAll('.back-home-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab('athan'));
  });
  document.getElementById('btn-enable-compass').addEventListener('click', enableCompassSensor);

  document.getElementById('ayah-reciter-select').addEventListener('change', (e) => {
    state.selectedAyahReciter = e.target.value;
  });
  document.getElementById('surah-search').addEventListener('input', (e) => {
    renderSurahList(e.target.value.trim().toLowerCase());
  });
  document.getElementById('btn-font-inc').addEventListener('click', () => {
    state.arabicFontSize = Math.min(2.8, state.arabicFontSize + 0.15);
    document.querySelectorAll('.ayah-arabic').forEach((el) => (el.style.fontSize = `${state.arabicFontSize}rem`));
  });
  document.getElementById('btn-font-dec').addEventListener('click', () => {
    state.arabicFontSize = Math.max(1.2, state.arabicFontSize - 0.15);
    document.querySelectorAll('.ayah-arabic').forEach((el) => (el.style.fontSize = `${state.arabicFontSize}rem`));
  });
  document.getElementById('btn-toggle-translation').addEventListener('click', () => {
    state.showTranslation = !state.showTranslation;
    document.querySelectorAll('.ayah-translation').forEach((el) => el.classList.toggle('hidden', !state.showTranslation));
  });
}

function openLocationSetup() {
  document.getElementById('step-language').classList.remove('active');
  document.getElementById('step-location').classList.add('active');
  showOnboarding();
}

function saveLocationAndStart(loc) {
  state.location = loc;
  localStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
  localStorage.setItem(STORAGE_KEYS.setupDone, 'true');
  launchApp();
}

function switchTab(tab) {
  document.querySelectorAll('.bottom-nav-item[data-tab]').forEach((p) => p.classList.toggle('active', p.dataset.tab === tab));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
}

function getCalculationMethod(loc) {
  const cc = (loc.countryCode || '').toUpperCase();
  const country = (loc.country || '').toLowerCase();
  if (cc === 'SA' || country.includes('saudi')) return 4; // Umm Al-Qura
  if (cc === 'EG' || country.includes('egypt')) return 5; // Egyptian General Authority
  if (cc === 'TR' || country.includes('turkey')) return 13; // Diyanet
  if (cc === 'US' || cc === 'CA' || country.includes('united states') || country.includes('canada')) return 2; // ISNA
  return 3; // Muslim World League
}

async function fetchPrayerTimes() {
  const loc = state.location;
  const method = getCalculationMethod(loc);
  const url =
    loc.type === 'coords'
      ? `https://api.aladhan.com/v1/timings?latitude=${loc.lat}&longitude=${loc.lon}&method=${method}`
      : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(loc.city)}&country=${encodeURIComponent(loc.country)}&method=${method}`;

  try {
    const res = await fetch(url);
    const json = await res.json();
    if (json.code === 200) {
      state.timings = json.data.timings;
      state.timezone = json.data.meta?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      const hijri = json.data.date.hijri;
      document.getElementById('hijri-date').textContent = `${hijri.day} ${hijri.month.en} ${hijri.year} AH`;
      renderPrayerCards();
      startCountdown();
    }
  } catch {
    document.getElementById('hijri-date').textContent = 'Unable to load prayer times.';
  }
}

function cleanTime(raw) {
  return raw.split(' ')[0];
}

function format12Hour(hhmm) {
  const [h, m] = cleanTime(hhmm).split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function renderPrayerCards() {
  if (!state.timings) return;
  const keys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const icons = { Fajr: '🌅', Dhuhr: '☀️', Asr: '🌤️', Maghrib: '🌇', Isha: '🌙' };
  const nextKey = getNextPrayerKey();
  const dict = I18N[state.lang].prayers;

  document.getElementById('prayer-grid').innerHTML = keys
    .map(
      (k) => `
    <div class="prayer-chip ${k === nextKey ? 'is-next' : ''}">
      <span class="p-icon">${icons[k]}</span>
      <div class="p-name">${dict[k]}</div>
      <div class="p-time">${cleanTime(state.timings[k])}</div>
    </div>`
    )
    .join('');

  document.getElementById('next-prayer-name').textContent = dict[nextKey] || nextKey;
  document.getElementById('next-prayer-time').textContent = format12Hour(state.timings[nextKey]);
}

function getCityNow() {
  if (!state.timezone) return new Date();
  const str = new Date().toLocaleString('en-US', { timeZone: state.timezone });
  return new Date(str);
}

function getNextPrayerKey() {
  const keys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const now = getCityNow();
  for (const k of keys) {
    const [h, m] = cleanTime(state.timings[k]).split(':').map(Number);
    const t = new Date(now);
    t.setHours(h, m, 0, 0);
    if (t > now) return k;
  }
  return 'Fajr';
}

function startCountdown() {
  if (state.countdownInterval) clearInterval(state.countdownInterval);
  const update = () => {
    if (!state.timings) return;
    const now = getCityNow();
    const nextKey = getNextPrayerKey();
    const [h, m] = cleanTime(state.timings[nextKey]).split(':').map(Number);
    const target = new Date(now);
    target.setHours(h, m, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);

    const diff = Math.max(0, Math.floor((target - now) / 1000));
    const hrs = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const secs = String(diff % 60).padStart(2, '0');
    document.getElementById('countdown-timer').textContent = `${hrs}:${mins}:${secs}`;
    checkAthanAlert(now);
  };
  update();
  state.countdownInterval = setInterval(update, 1000);
}

function checkAthanAlert(now) {
  if (!state.timings) return;
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const keys = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  for (const k of keys) {
    if (state.athanSchedule[k] && cleanTime(state.timings[k]) === hhmm && state.lastAlertKey !== `${k}-${hhmm}`) {
      state.lastAlertKey = `${k}-${hhmm}`;
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Noor — Prayer Time', { body: `It is time for ${k}` });
      }
      const voice = ATHAN_VOICES[state.selectedVoice];
      if (state.athanAudio) state.athanAudio.pause();
      state.athanAudio = new Audio(voice.url);
      state.athanAudio.play().catch(() => {});
    }
  }
}

function openPage(page) {
  switchTab(page);
  if (page === 'quran') return;

  if (page === 'qibla') {
    const bearing = state.location?.lat ? calculateQibla(state.location.lat, state.location.lon) : 136;
    document.getElementById('qibla-needle').style.transform = `rotate(${bearing}deg)`;
    document.getElementById('qibla-bearing-text').textContent =
      state.lang === 'ar' ? `زاوية القبلة: ${bearing.toFixed(1)}°` : `Qibla Bearing: ${bearing.toFixed(1)}°`;
    startCompassListener();
  } else if (page === 'athan-audio') {
    const body = document.getElementById('athan-audio-page-body');
    const isAr = state.lang === 'ar';
    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px">
        <select id="athan-voice-select" style="padding:12px 14px;border-radius:12px;border:1px solid var(--border-soft);background:var(--cream-bg);font-family:inherit">
          ${ATHAN_VOICES.map((v, i) => `<option value="${i}" ${i === state.selectedVoice ? 'selected' : ''}>${isAr ? v.nameAr : v.nameEn}</option>`).join('')}
        </select>
        <div style="display:flex;gap:10px">
          <button type="button" id="btn-athan-play" class="btn-primary" style="flex:1">${isAr ? '▶ تشغيل الأذان' : '▶ Play Athan'}</button>
          <button type="button" id="btn-athan-stop" class="btn-secondary">${isAr ? '⏹ إيقاف' : '⏹ Stop'}</button>
        </div>
        <div id="athan-status" style="font-size:0.9rem;color:var(--text-muted)"></div>
      </div>`;
    document.getElementById('athan-voice-select').addEventListener('change', (e) => {
      state.selectedVoice = Number(e.target.value);
    });
    document.getElementById('btn-athan-play').addEventListener('click', () => {
      if (state.athanAudio) state.athanAudio.pause();
      const voice = ATHAN_VOICES[state.selectedVoice];
      state.athanAudio = new Audio(voice.url);
      document.getElementById('athan-status').textContent = isAr ? `جاري تشغيل: ${voice.nameAr}` : `Playing: ${voice.nameEn}`;
      state.athanAudio.play().catch(() => {
        document.getElementById('athan-status').textContent = isAr ? 'تعذر التشغيل، تحقق من الاتصال.' : 'Playback failed. Check connection.';
      });
    });
    document.getElementById('btn-athan-stop').addEventListener('click', () => {
      if (state.athanAudio) {
        state.athanAudio.pause();
        state.athanAudio.currentTime = 0;
      }
      document.getElementById('athan-status').textContent = '';
    });
  } else if (page === 'tasbih') {
    const body = document.getElementById('tasbih-page-body');
    const isAr = state.lang === 'ar';
    body.innerHTML = `
      <div style="text-align:center;display:flex;flex-direction:column;gap:16px">
        <input type="text" id="tasbih-dua-input" value="${state.tasbihText}" placeholder="${isAr ? 'اكتب الذكر أو الدعاء هنا (مثلاً: أستغفر الله)' : 'Write your Dua / Dhikr here...'}" />
        <div style="display:flex;justify-content:center;gap:10px">
          <button type="button" class="chip tasbih-target-btn ${state.tasbihTarget === 33 ? 'active' : ''}" data-target="33">33</button>
          <button type="button" class="chip tasbih-target-btn ${state.tasbihTarget === 99 ? 'active' : ''}" data-target="99">99</button>
          <button type="button" class="chip tasbih-target-btn ${state.tasbihTarget === 0 ? 'active' : ''}" data-target="0">∞</button>
        </div>
        <div id="tasbih-val" style="font-size:3rem;font-weight:700;color:var(--green-deep)">
          ${state.tasbihCount}${state.tasbihTarget ? ` / ${state.tasbihTarget}` : ''}
        </div>
        <div style="display:flex;justify-content:center;gap:12px">
          <button type="button" id="btn-tasbih-inc" class="btn-primary">${isAr ? 'تسبيح (+1)' : 'Count (+1)'}</button>
          <button type="button" id="btn-tasbih-reset" class="btn-secondary">${isAr ? 'تصفير' : 'Reset'}</button>
        </div>
      </div>`;
    const updateTasbihUI = () => {
      document.getElementById('tasbih-val').textContent = `${state.tasbihCount}${state.tasbihTarget ? ` / ${state.tasbihTarget}` : ''}`;
    };
    document.getElementById('tasbih-dua-input').addEventListener('input', (e) => {
      state.tasbihText = e.target.value;
    });
    body.querySelectorAll('.tasbih-target-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tasbihTarget = Number(btn.dataset.target);
        body.querySelectorAll('.tasbih-target-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        updateTasbihUI();
      });
    });
    document.getElementById('btn-tasbih-inc').addEventListener('click', () => {
      state.tasbihCount += 1;
      if (state.tasbihTarget && state.tasbihCount > state.tasbihTarget) state.tasbihCount = 1;
      localStorage.setItem(STORAGE_KEYS.tasbih, state.tasbihCount);
      updateTasbihUI();
    });
    document.getElementById('btn-tasbih-reset').addEventListener('click', () => {
      state.tasbihCount = 0;
      localStorage.setItem(STORAGE_KEYS.tasbih, 0);
      updateTasbihUI();
    });
  } else if (page === 'athkar') {
    loadDuasLibrary(null, document.getElementById('athkar-page-body'));
  } else if (page === 'hear-quran') {
    loadHearQuranPage(document.getElementById('hear-quran-page-body'));
  } else if (page === 'calendar') {
    loadCalendarPage(document.getElementById('calendar-page-body'));
  } else if (page === 'names') {
    loadNamesPage(document.getElementById('names-page-body'));
  } else if (page === 'bookmarks') {
    loadBookmarksPage(document.getElementById('bookmarks-page-body'));
  } else if (page === 'zakat') {
    loadZakatPage(document.getElementById('zakat-page-body'));
  } else if (page === 'mosques') {
    loadMosquesPage(document.getElementById('mosques-page-body'));
  } else if (page === 'stats') {
    loadStatsPage(document.getElementById('stats-page-body'));
  } else if (page === 'quran-search') {
    loadQuranSearch();
  } else if (page === 'ramadan') {
    loadRamadan();
  } else if (page === 'hadith') {
    loadHadith();
  } else if (page === 'learning') {
    loadLearning();
  } else if (page === 'settings') {
    loadAthanSettings();
  }
}

function enableCompassSensor() {
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission()
      .then((res) => {
        if (res === 'granted') startCompassListener();
      })
      .catch(() => {});
  } else {
    startCompassListener();
  }
}

function startCompassListener() {
  const handler = (e) => {
    const heading = e.webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : null);
    if (heading == null) return;
    const dial = document.getElementById('compass-dial');
    if (dial) dial.style.transform = `rotate(${-heading}deg)`;
  };
  window.addEventListener('deviceorientationabsolute', handler, true);
  window.addEventListener('deviceorientation', handler, true);
}

async function loadDuasLibrary(title, body) {
  const isAr = state.lang === 'ar';
  if (title) title.textContent = isAr ? 'مكتبة الأذكار والأدعية' : 'Duas & Athkar Library';
  body.innerHTML = `<div class="loading-state">${isAr ? 'جاري تحميل الأذكار...' : 'Loading Duas library...'}</div>`;

  try {
    if (!state.duasCache) {
      const res = await fetch('https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json');
      state.duasCache = await res.json();
    }
    const categories = state.duasCache.slice(0, 12);
    body.innerHTML = `
      <select id="dua-cat-select" style="width:100%;padding:10px 14px;border-radius:12px;border:1px solid var(--border-soft);background:var(--cream-bg);margin-bottom:12px;font-family:inherit">
        ${categories.map((c, i) => `<option value="${i}">${c.category}</option>`).join('')}
      </select>
      <div id="dua-items-list" style="max-height:62vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px"></div>`;

    const renderCat = (idx) => {
      const items = categories[idx]?.array || [];
      document.getElementById('dua-items-list').innerHTML = items
        .slice(0, 15)
        .map(
          (d) => `
        <div class="ayah-card" style="padding:14px">
          <p class="arabic-text" style="font-size:1.25rem;color:var(--green-deep)">${d.text}</p>
          <span style="font-size:0.8rem;color:var(--text-muted)">${isAr ? 'التكرار:' : 'Repeat:'} ${d.count || 1}</span>
        </div>`
        )
        .join('');
    };
    renderCat(0);
    document.getElementById('dua-cat-select').addEventListener('change', (e) => renderCat(Number(e.target.value)));
  } catch {
    body.innerHTML = `<p class="arabic-text" style="font-size:1.25rem;color:var(--green-deep)">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ</p>`;
  }
}

function calculateQibla(lat, lon) {
  const kLat = (21.4225 * Math.PI) / 180;
  const kLon = (39.8262 * Math.PI) / 180;
  const uLat = (lat * Math.PI) / 180;
  const uLon = (lon * Math.PI) / 180;
  const dLon = kLon - uLon;
  const y = Math.sin(dLon);
  const x = Math.cos(uLat) * Math.tan(kLat) - Math.sin(uLat) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function playAthanChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  [293.66, 349.23, 392.0, 440.0, 392.0].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + idx * 0.45 + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.45 + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + idx * 0.45);
    osc.stop(ctx.currentTime + idx * 0.45 + 0.44);
  });
}

async function loadSurahList() {
  try {
    const res = await fetch('https://api.alquran.cloud/v1/surah');
    const json = await res.json();
    if (json.code === 200) {
      state.surahs = json.data;
      renderSurahList();
      loadSurah(1);
    }
  } catch {
    document.getElementById('surah-list').innerHTML = '<div class="loading-state">Failed to load Surahs.</div>';
  }
}

function renderSurahList(filter = '') {
  const list = document.getElementById('surah-list');
  const filtered = state.surahs.filter(
    (s) => s.englishName.toLowerCase().includes(filter) || s.name.includes(filter) || String(s.number) === filter
  );
  list.innerHTML = filtered
    .map(
      (s) => `
    <button type="button" class="surah-item" data-surah="${s.number}">
      <span><span class="surah-num">${s.number}</span>${s.englishName}</span>
      <span class="surah-ar">${s.name}</span>
    </button>`
    )
    .join('');

  list.querySelectorAll('.surah-item').forEach((btn) => {
    btn.addEventListener('click', () => loadSurah(Number(btn.dataset.surah)));
  });
}

async function loadSurah(num) {
  state.lastSurah = num;
  localStorage.setItem(STORAGE_KEYS.lastSurah, num);
  const container = document.getElementById('ayah-container');
  container.innerHTML = '<div class="loading-state">Loading Surah...</div>';
  document.querySelectorAll('.surah-item').forEach((el) => el.classList.toggle('active', Number(el.dataset.surah) === num));

  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.sahih`);
    const json = await res.json();
    if (json.code !== 200) return;

    const [arEd, enEd] = json.data;
    document.getElementById('reader-surah-title').textContent = `${arEd.englishName} (${arEd.name})`;
    document.getElementById('reader-surah-meta').textContent = `${arEd.revelationType} • ${arEd.numberOfAyahs} Ayahs`;
    document.getElementById('bismillah-banner').classList.toggle('hidden', num === 9);

    container.innerHTML = arEd.ayahs
      .map(
        (ayah, i) => `
      <article class="ayah-card">
        <div class="ayah-arabic" style="font-size: ${state.arabicFontSize}rem">
          <button type="button" class="ctrl-btn btn-hear-ayah" data-surah="${num}" data-ayah="${ayah.numberInSurah}" title="Hear Ayah" style="margin-inline-end:6px;font-size:0.85rem">🔊</button>
          <button type="button" class="ctrl-btn btn-tafsir-ayah" data-surah="${num}" data-ayah="${ayah.numberInSurah}" title="Tafsir" style="margin-inline-end:6px;font-size:0.85rem">📘</button>
          <button type="button" class="ctrl-btn btn-bookmark-ayah" data-surah="${num}" data-ayah="${ayah.numberInSurah}" data-text="${ayah.text.replace(/"/g, '&quot;')}" title="Bookmark" style="margin-inline-end:8px;font-size:0.85rem">⭐</button>
          ${ayah.text} <span class="ayah-number-badge">﴿${ayah.numberInSurah}﴾</span>
        </div>
        <div class="ayah-translation ${state.showTranslation ? '' : 'hidden'}">
          ${enEd.ayahs[i]?.text || ''}
        </div>
        <div class="ayah-tafsir hidden" id="tafsir-${num}-${ayah.numberInSurah}" style="margin-top:8px;padding:10px;border-radius:10px;background:var(--cream-surface);font-size:0.95rem;color:var(--green-deep)"></div>
      </article>`
      )
      .join('');

    container.querySelectorAll('.btn-hear-ayah').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s3 = String(btn.dataset.surah).padStart(3, '0');
        const a3 = String(btn.dataset.ayah).padStart(3, '0');
        const url = `https://everyayah.com/data/${state.selectedAyahReciter}/${s3}${a3}.mp3`;
        if (state.ayahAudio) state.ayahAudio.pause();
        state.ayahAudio = new Audio(url);
        state.ayahAudio.play().catch(() => {});
      });
    });

    container.querySelectorAll('.btn-tafsir-ayah').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const box = document.getElementById(`tafsir-${btn.dataset.surah}-${btn.dataset.ayah}`);
        box.classList.toggle('hidden');
        if (!box.textContent) {
          box.textContent = state.lang === 'ar' ? 'جاري تحميل التفسير...' : 'Loading Tafsir...';
          try {
            const r = await fetch(`https://api.alquran.cloud/v1/ayah/${btn.dataset.surah}:${btn.dataset.ayah}/ar.muyassar`);
            const j = await r.json();
            box.textContent = j.data?.text || 'Tafsir unavailable.';
          } catch {
            box.textContent = 'Could not load Tafsir.';
          }
        }
      });
    });

    container.querySelectorAll('.btn-bookmark-ayah').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = { surah: Number(btn.dataset.surah), ayah: Number(btn.dataset.ayah), text: btn.dataset.text };
        const exists = state.bookmarks.some((b) => b.surah === item.surah && b.ayah === item.ayah);
        state.bookmarks = exists
          ? state.bookmarks.filter((b) => !(b.surah === item.surah && b.ayah === item.ayah))
          : [...state.bookmarks, item];
        localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(state.bookmarks));
        btn.style.background = exists ? '' : 'var(--green-tint)';
      });
    });
  } catch {
    container.innerHTML = '<div class="loading-state">Could not load Surah. Check your connection.</div>';
  }
}

async function loadHearQuranPage(body) {
  const isAr = state.lang === 'ar';
  body.innerHTML = `<div class="loading-state">${isAr ? 'جاري تحميل مكتبة القراء...' : 'Loading Quran reciters library...'}</div>`;

  try {
    const langParam = isAr ? 'ar' : 'eng';
    const res = await fetch(`https://www.mp3quran.net/api/v3/reciters?language=${langParam}`);
    const json = await res.json();
    const reciters = (json.reciters || []).filter((r) => r.moshaf && r.moshaf.length > 0);

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px">
        <input type="search" id="reciter-search" placeholder="${isAr ? 'ابحث عن القارئ...' : 'Search reciter (e.g. Husary, Minshawi, Alafasy)...'}" />
        <select id="reciter-select" style="padding:10px 14px;border-radius:12px;border:1px solid var(--border-soft);background:var(--cream-bg);font-family:inherit"></select>
        <select id="hear-surah-select" style="padding:10px 14px;border-radius:12px;border:1px solid var(--border-soft);background:var(--cream-bg);font-family:inherit">
          ${state.surahs.map((s) => `<option value="${s.number}">${s.number}. ${isAr ? s.name : s.englishName}</option>`).join('')}
        </select>
        <audio id="quran-audio-player" controls style="width:100%"></audio>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button type="button" id="btn-play-online" class="btn-primary" style="flex:1">${isAr ? '▶ استماع أونلاين' : '▶ Listen Online'}</button>
          <button type="button" id="btn-save-offline" class="btn-secondary">${isAr ? '⬇ حفظ للاستماع بدون نت' : '⬇ Save Offline'}</button>
        </div>
        <div id="hear-status" style="font-size:0.88rem;color:var(--text-muted)"></div>
      </div>`;

    const renderReciters = (q = '') => {
      const filtered = reciters.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
      document.getElementById('reciter-select').innerHTML = filtered
        .map((r) => `<option value="${r.id}">${r.name}</option>`)
        .join('');
    };
    renderReciters();

    const getAudioUrl = () => {
      const recId = Number(document.getElementById('reciter-select').value);
      const rec = reciters.find((r) => r.id === recId);
      const surahNum = String(document.getElementById('hear-surah-select').value).padStart(3, '0');
      const server = rec?.moshaf?.[0]?.server || '';
      return `${server}${surahNum}.mp3`;
    };

    document.getElementById('reciter-search').addEventListener('input', (e) => renderReciters(e.target.value));

    document.getElementById('btn-play-online').addEventListener('click', async () => {
      const url = getAudioUrl();
      const player = document.getElementById('quran-audio-player');
      const status = document.getElementById('hear-status');
      if ('caches' in window) {
        const cache = await caches.open('noor-quran-audio');
        const cached = await cache.match(url);
        if (cached) {
          const blob = await cached.blob();
          player.src = URL.createObjectURL(blob);
          player.play();
          status.textContent = isAr ? 'تم التشغيل من الذاكرة (بدون نت)' : 'Playing from offline cache';
          return;
        }
      }
      player.src = url;
      player.play();
      status.textContent = isAr ? 'جاري التشغيل أونلاين...' : 'Streaming online...';
    });

    document.getElementById('btn-save-offline').addEventListener('click', async () => {
      const url = getAudioUrl();
      const status = document.getElementById('hear-status');
      status.textContent = isAr ? 'جاري التحميل للحفظ بدون نت...' : 'Downloading for offline listening...';
      try {
        const cache = await caches.open('noor-quran-audio');
        await cache.add(url);
        status.textContent = isAr ? '✓ تم الحفظ! يمكنك الاستماع بدون نت.' : '✓ Saved! Available offline.';
      } catch {
        status.textContent = isAr ? 'تعذر الحفظ، تحقق من الاتصال.' : 'Download failed. Check connection.';
      }
    });
  } catch {
    body.innerHTML = `<div class="loading-state">${isAr ? 'تعذر تحميل مكتبة القراء.' : 'Could not load reciters library.'}</div>`;
  }
}

async function loadCalendarPage(body) {
  const isAr = state.lang === 'ar';
  body.innerHTML = `<div class="loading-state">${isAr ? 'جاري تحميل التقويم الهجري...' : 'Loading Hijri Calendar...'}</div>`;
  const now = getCityNow();
  try {
    const res = await fetch(`https://api.aladhan.com/v1/gToHCalendar/${now.getMonth() + 1}/${now.getFullYear()}`);
    const json = await res.json();
    const days = json.data || [];
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;max-height:62vh;overflow-y:auto">
        ${days
          .map(
            (d) => `
          <div class="ayah-card" style="padding:12px;text-align:center">
            <div style="font-weight:700;color:var(--green-deep)">${d.hijri.day} ${isAr ? d.hijri.month.ar : d.hijri.month.en}</div>
            <div style="font-size:0.8rem;color:var(--text-muted)">${d.gregorian.date}</div>
          </div>`
          )
          .join('')}
      </div>`;
  } catch {
    body.innerHTML = `<div class="loading-state">${isAr ? 'تعذر تحميل التقويم.' : 'Could not load calendar.'}</div>`;
  }
}

async function loadNamesPage(body) {
  const isAr = state.lang === 'ar';
  body.innerHTML = `<div class="loading-state">${isAr ? 'جاري تحميل أسماء الله الحسنى...' : 'Loading 99 Names of Allah...'}</div>`;
  try {
    const res = await fetch('https://api.aladhan.com/v1/asmaAlHusna');
    const json = await res.json();
    const names = json.data || [];
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-height:62vh;overflow-y:auto">
        ${names
          .map(
            (n) => `
          <div class="ayah-card" style="padding:14px;text-align:center">
            <div class="arabic-text" style="font-size:1.5rem;color:var(--green-deep)">${n.name}</div>
            <div style="font-size:0.85rem;font-weight:600">${n.transliteration}</div>
            <div style="font-size:0.78rem;color:var(--text-muted)">${n.en?.meaning || ''}</div>
          </div>`
          )
          .join('')}
      </div>`;
  } catch {
    body.innerHTML = `<div class="loading-state">${isAr ? 'تعذر تحميل الأسماء.' : 'Could not load names.'}</div>`;
  }
}

function loadBookmarksPage(body) {
  const isAr = state.lang === 'ar';
  const resumeBtn = `<button type="button" id="btn-resume-surah" class="btn-primary" style="margin-bottom:14px">${isAr ? `متابعة القراءة (سورة ${state.lastSurah})` : `Resume Last Read (Surah ${state.lastSurah})`}</button>`;
  if (!state.bookmarks.length) {
    body.innerHTML = `${resumeBtn}<p style="color:var(--text-muted)">${isAr ? 'لا توجد آيات محفوظة بعد. اضغط ⭐ بجانب أي آية لحفظها.' : 'No bookmarked Ayahs yet. Click ⭐ beside any Ayah to save it.'}</p>`;
  } else {
    body.innerHTML = `
      ${resumeBtn}
      <div style="display:flex;flex-direction:column;gap:10px;max-height:58vh;overflow-y:auto">
        ${state.bookmarks
          .map(
            (b) => `
          <div class="ayah-card" style="padding:14px">
            <div class="arabic-text" style="font-size:1.3rem;color:var(--green-deep)">${b.text}</div>
            <div style="font-size:0.8rem;color:var(--text-muted)">Surah ${b.surah} : Ayah ${b.ayah}</div>
          </div>`
          )
          .join('')}
      </div>`;
  }
  document.getElementById('btn-resume-surah').addEventListener('click', () => {
    switchTab('quran');
    loadSurah(state.lastSurah);
  });
}

function loadZakatPage(body) {
  const isAr = state.lang === 'ar';
  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px">
      <label style="font-size:0.9rem;color:var(--text-muted)">${isAr ? 'سعر جرام الذهب عيار ٢٤ (لتحديد النصاب ٨٥ جم):' : '24K Gold Price per Gram (for 85g Nisab):'}</label>
      <input type="number" id="z-gold-price" value="85" min="0" step="any" />
      <label style="font-size:0.9rem;color:var(--text-muted)">${isAr ? 'النقد والمدخرات البنكية:' : 'Cash & Bank Savings:'}</label>
      <input type="number" id="z-cash" value="0" min="0" step="any" />
      <label style="font-size:0.9rem;color:var(--text-muted)">${isAr ? 'الذهب (بالجرام):' : 'Gold Owned (in grams):'}</label>
      <input type="number" id="z-gold-grams" value="0" min="0" step="any" />
      <label style="font-size:0.9rem;color:var(--text-muted)">${isAr ? 'الديون المستحقة عليك (تُخصم):' : 'Short-term Debts (deducted):'}</label>
      <input type="number" id="z-debts" value="0" min="0" step="any" />
      <button type="button" id="btn-calc-zakat" class="btn-primary">${isAr ? 'احسب الزكاة (٢.٥٪)' : 'Calculate Zakat (2.5%)'}</button>
      <div id="zakat-result" class="ayah-card" style="padding:14px;font-weight:700;color:var(--green-deep)"></div>
    </div>`;

  document.getElementById('btn-calc-zakat').addEventListener('click', () => {
    const goldPrice = Number(document.getElementById('z-gold-price').value) || 0;
    const cash = Number(document.getElementById('z-cash').value) || 0;
    const goldGrams = Number(document.getElementById('z-gold-grams').value) || 0;
    const debts = Number(document.getElementById('z-debts').value) || 0;

    const nisab = 85 * goldPrice;
    const netWealth = Math.max(0, cash + goldGrams * goldPrice - debts);
    const zakatDue = netWealth >= nisab && nisab > 0 ? netWealth * 0.025 : 0;

    document.getElementById('zakat-result').innerHTML =
      zakatDue > 0
        ? `${isAr ? 'الزكاة الواجبة:' : 'Zakat Due:'} ${zakatDue.toFixed(2)} (${isAr ? 'النصاب:' : 'Nisab:'} ${nisab.toFixed(2)})`
        : `${isAr ? 'لم يبلغ النصاب' : 'Below Nisab'} (${nisab.toFixed(2)}) — ${isAr ? 'لا زكاة واجبة' : 'No Zakat due'}`;
  });
}

function loadMosquesPage(body) {
  const isAr = state.lang === 'ar';
  const loc = state.location;
  const query = loc?.lat ? `${loc.lat},${loc.lon}` : encodeURIComponent(loc?.city || 'Makkah');
  const mapsUrl = `https://www.google.com/maps/search/mosque/@${query},14z`;
  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;text-align:center">
      <p style="color:var(--text-muted)">${isAr ? 'اعثر على أقرب المساجد لموقعك الحالي:' : 'Find the nearest mosques to your current location:'}</p>
      <a href="${mapsUrl}" target="_blank" class="btn-primary" style="text-decoration:none;display:inline-block">
        🕌 ${isAr ? 'فتح خريطة المساجد القريبة' : 'Open Nearby Mosques on Map'}
      </a>
    </div>`;
}

function loadStatsPage(body) {
  const isAr = state.lang === 'ar';
  const today = new Date().toISOString().slice(0, 10);
  const todayLog = state.prayerLog[today] || {};
  const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const dict = I18N[state.lang].prayers;

  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px">
      <p style="font-size:1.05rem">${isAr ? 'إجمالي التسبيحات:' : 'Total Tasbihs:'} <strong>${state.tasbihCount}</strong></p>
      <h4 style="color:var(--green-deep)">${isAr ? 'متابعة صلوات اليوم:' : "Today's Prayer Tracker:"}</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${prayers
          .map(
            (p) => `
          <button type="button" class="chip prayer-log-btn ${todayLog[p] ? 'active' : ''}" data-prayer="${p}">
            ${todayLog[p] ? '✓ ' : ''}${dict[p]}
          </button>`
          )
          .join('')}
      </div>
    </div>`;

  body.querySelectorAll('.prayer-log-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.prayer;
      todayLog[p] = !todayLog[p];
      state.prayerLog[today] = todayLog;
      localStorage.setItem('noor_prayer_log', JSON.stringify(state.prayerLog));
      loadStatsPage(body);
    });
  });
}

function loadQuranSearch() {
  const body = document.getElementById('quran-search-body');
  const ar = state.lang === 'ar';
  body.innerHTML = `<p class="subpage-note">${ar ? 'ابحث في نص القرآن العربي أو الترجمة الإنجليزية.' : 'Search the Arabic Quran text or its English translation.'}</p><form id="qsearch-form" class="inline-form"><input id="qsearch-input" type="search" required minlength="2" placeholder="${ar ? 'كلمة عربية أو عبارة إنجليزية' : 'Arabic word or English phrase'}"><button class="btn-primary" type="submit">${ar ? 'بحث' : 'Search'}</button></form><div id="qsearch-results" aria-live="polite"></div>`;
  document.getElementById('qsearch-form').addEventListener('submit', async e => {
    e.preventDefault(); const q = document.getElementById('qsearch-input').value.trim().toLocaleLowerCase();
    const results = document.getElementById('qsearch-results'); results.innerHTML = `<p class="loading-state">${ar ? 'جارٍ تحميل القرآن والبحث...' : 'Loading Quran text and searching...'}</p>`;
    try {
      if (!state.quranSearchCache) {
        const response = await fetch('https://api.alquran.cloud/v1/quran/editions/quran-uthmani,en.sahih');
        const json = await response.json(); if (json.code !== 200) throw new Error('Quran unavailable');
        const [arabic, english] = json.data;
        state.quranSearchCache = arabic.surahs.flatMap((s, i) => s.ayahs.map((a, j) => ({surah:i+1, ayah:j+1, ar:a.text, en:english.surahs[i].ayahs[j].text})));
      }
      const hits = state.quranSearchCache.filter(a => a.ar.includes(q) || a.en.toLocaleLowerCase().includes(q)).slice(0,100);
      results.innerHTML = hits.length ? hits.map(a => `<article class="ayah-card search-hit"><p class="arabic-text">${a.ar}</p><p>${a.en}</p><small>${ar ? `السورة ${a.surah} • الآية ${a.ayah}` : `Surah ${a.surah}, Ayah ${a.ayah}`}</small><button class="ctrl-btn jump-ayah" data-surah="${a.surah}" data-ayah="${a.ayah}">${ar ? 'افتح الآية' : 'Open Ayah'}</button></article>`).join('') : `<p class="loading-state">${ar ? 'لا توجد نتائج.' : 'No matches found.'}</p>`;
      results.querySelectorAll('.jump-ayah').forEach(b => b.addEventListener('click', () => { switchTab('quran'); loadSurah(Number(b.dataset.surah)).then(() => { document.querySelectorAll('#ayah-container .ayah-card')[Number(b.dataset.ayah)-1]?.scrollIntoView({behavior:'smooth',block:'start'}); }); }));
    } catch { results.innerHTML = `<p class="loading-state">${ar ? 'تعذر تحميل القرآن. تحقق من اتصالك.' : 'Could not load Quran text. Check your connection.'}</p>`; }
  });
}

function loadRamadan() {
  const body=document.getElementById('ramadan-body'), ar=state.lang==='ar';
  const today=new Date().toLocaleDateString('en-CA',{timeZone:state.timezone||undefined});
  const times=state.timings;
  body.innerHTML=`<p class="subpage-note">${ar?'يعرض وقت الفجر للسحور ووقت المغرب للإفطار حسب جدول الصلاة الحالي. عدّل مواقيتك المحلية عند الحاجة.':'Suhoor cutoff uses Fajr and Iftar uses Maghrib from your current prayer schedule. Adjust your local prayer times if needed.'}</p><div class="tracker-countdowns"><article class="ayah-card"><strong>${ar?'السحور • الفجر':'Suhoor cutoff • Fajr'}</strong><div id="suhoor-countdown" class="tracker-clock">--:--:--</div></article><article class="ayah-card"><strong>${ar?'الإفطار • المغرب':'Iftar • Maghrib'}</strong><div id="iftar-countdown" class="tracker-clock">--:--:--</div></article></div><div class="tracker-actions"><button id="fasting-toggle" class="chip ${state.fastingLog[today]?'active':''}">${state.fastingLog[today]?'✓ ':''}${ar?'صمت اليوم':'Fast logged today'}</button><button id="taraweeh-toggle" class="chip ${state.taraweehLog[today]?'active':''}">${state.taraweehLog[today]?'✓ ':''}${ar?'صلاة التراويح':'Taraweeh completed'}</button></div><p>${ar?'أيام الصيام المسجلة':'Fasting days logged'}: <strong>${Object.values(state.fastingLog).filter(Boolean).length}</strong> · ${ar?'التراويح':'Taraweeh'}: <strong>${Object.values(state.taraweehLog).filter(Boolean).length}</strong></p>`;
  const toggle=(id,log,key,label)=>document.getElementById(id).addEventListener('click',()=>{log[key]=!log[key];localStorage.setItem(id==='fasting-toggle'?'noor_fasting_log':'noor_taraweeh_log',JSON.stringify(log));loadRamadan();});
  toggle('fasting-toggle',state.fastingLog,today); toggle('taraweeh-toggle',state.taraweehLog,today);
  const update=()=>{if(!times)return; for(const [id,key] of [['suhoor-countdown','Fajr'],['iftar-countdown','Maghrib']]){const el=document.getElementById(id);if(!el)return;const now=getCityNow(),[h,m]=cleanTime(times[key]).split(':').map(Number);let target=new Date(now);target.setHours(h,m,0,0);if(target<=now)target.setDate(target.getDate()+1);let d=Math.max(0,Math.floor((target-now)/1000));el.textContent=`${String(d/3600|0).padStart(2,'0')}:${String(d%3600/60|0).padStart(2,'0')}:${String(d%60).padStart(2,'0')}`;}};
  update(); if(state.ramadanInterval)clearInterval(state.ramadanInterval);state.ramadanInterval=setInterval(update,1000);
}

const DAILY_HADITHS=[
 {en:'Actions are judged by intentions, and every person will have what they intended.',ar:'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',source:'Sahih al-Bukhari 1; Sahih Muslim 1907'},
 {en:'The best among you are those who learn the Quran and teach it.',ar:'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',source:'Sahih al-Bukhari 5027'},
 {en:'A good word is charity.',ar:'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ',source:'Sahih al-Bukhari 2989; Sahih Muslim 1009'},
 {en:'None of you truly believes until he loves for his brother what he loves for himself.',ar:'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',source:'Sahih al-Bukhari 13; Sahih Muslim 45'}
];
function loadHadith(){const day=Math.floor(Date.now()/86400000),h=DAILY_HADITHS[day%DAILY_HADITHS.length],ar=state.lang==='ar';document.getElementById('hadith-body').innerHTML=`<article class="ayah-card hadith-card"><p class="arabic-text">${h.ar}</p><p class="hadith-translation">${h.en}</p><small>${ar?'المصدر: ':'Source: '}${h.source}</small></article><p class="subpage-note">${ar?'حديث مختار من صحيح البخاري أو صحيح مسلم.':'Selected from Sahih al-Bukhari or Sahih Muslim.'}</p>`;}

function loadAthanSettings(){const body=document.getElementById('settings-body'),ar=state.lang==='ar',keys=['Fajr','Dhuhr','Asr','Maghrib','Isha'];body.innerHTML=`<p class="subpage-note">${ar?'اختر الصلوات التي تريد تشغيل الأذان لها. يتطلب التنبيه بقاء الموقع مفتوحًا.':'Choose which prayers should play the Athan. Alerts require the site to remain open.'}</p><div class="athan-settings">${keys.map(k=>`<label class="athan-setting"><span>${I18N[state.lang].prayers[k]}</span><input type="checkbox" data-prayer="${k}" ${state.athanSchedule[k]?'checked':''}></label>`).join('')}</div><button type="button" id="btn-notifications" class="btn-secondary">${ar?'تفعيل إشعارات المتصفح':'Enable browser notifications'}</button><p id="notification-status" class="subpage-note" aria-live="polite"></p>`;body.querySelectorAll('[data-prayer]').forEach(input=>input.addEventListener('change',()=>{state.athanSchedule[input.dataset.prayer]=input.checked;localStorage.setItem('noor_athan_schedule',JSON.stringify(state.athanSchedule));}));document.getElementById('btn-notifications').onclick=async()=>{const status=document.getElementById('notification-status');if(!('Notification'in window)){status.textContent=ar?'المتصفح لا يدعم الإشعارات.':'This browser does not support notifications.';return;}const result=await Notification.requestPermission();status.textContent=result==='granted'?(ar?'تم تفعيل الإشعارات.':'Notifications enabled.'):(ar?'لم يتم السماح بالإشعارات.':'Notifications were not permitted.');};}

const LEARNING_STEPS={
 wudu:[
  {scene:'hands',image:1,title:['Say Bismillah and wash the hands','قل بسم الله واغسل الكفين'],detail:['Make the intention in your heart; begin by saying “Bismillah.” Then wash both hands to the wrists, between the fingers, right then left.','انوِ الوضوء بقلبك وابدأ بقول «بسم الله». ثم اغسل الكفين إلى الرسغين مع تخليل الأصابع، اليمنى ثم اليسرى.'],say:['بِسْمِ اللَّهِ','Bismillah — In the name of Allah','Say once at the beginning.'],count:'Bismillah once; wash each hand 3 times (recommended)',visual:'hands'},
  {scene:'mouth',image:2,title:['Rinse the mouth','تمضمض'],detail:['Take water in the right hand and rinse the mouth, then spit it out.','خذ الماء باليد اليمنى وتمضمض ثم أخرجه.'],say:['','No specific phrase is prescribed for each rinse.',''],count:'3 times (recommended)',visual:'face'},
  {scene:'nose',image:3,title:['Cleanse the nose','استنشق واستنثر'],detail:['Gently draw water into the nose, then blow it out. Be gentle and do not force water.','استنشق الماء بلطف ثم أخرجه، وارفق بنفسك ولا تبالغ.'],say:['','No specific phrase is prescribed for each rinse.',''],count:'3 times (recommended)',visual:'face'},
  {scene:'face',image:4,title:['Wash the face','اغسل الوجه'],detail:['Wash the whole face from the hairline to the chin and from ear to ear.','اغسل الوجه كاملًا من منابت الشعر إلى الذقن ومن الأذن إلى الأذن.'],say:['','No specific phrase is prescribed for each wash.',''],count:'3 times (recommended)',visual:'face'},
  {scene:'arms',image:5,title:['Wash arms to the elbows','اغسل الذراعين إلى المرفقين'],detail:['Wash the right arm including the elbow, then the left. Let water reach all around the arm.','اغسل الذراع اليمنى مع المرفق، ثم اليسرى، وأوصل الماء إلى جميع الذراع.'],say:['','No specific phrase is prescribed for each wash.',''],count:'3 times each (recommended)',visual:'arms'},
  {scene:'head',image:6,title:['Wipe the head and ears','امسح الرأس والأذنين'],detail:['With wet hands, wipe over the head once from front to back. Wipe the ears with the same remaining water.','امسح رأسك بيدين مبتلتين مرة واحدة من الأمام إلى الخلف. وامسح أذنيك ببقية البلل.'],say:['','No specific phrase is prescribed.',''],count:'Wipe once',visual:'head'},
  {scene:'feet',image:7,title:['Wash the feet','اغسل القدمين إلى الكعبين'],detail:['Wash the right foot then the left, including the ankles and between the toes.','اغسل القدم اليمنى ثم اليسرى مع الكعبين وما بين الأصابع.'],say:['','No specific phrase is prescribed for each wash.',''],count:'3 times each (recommended)',visual:'feet'},
  {scene:'dua',image:8,title:['Finish with the testimony','اختم بالشهادة'],detail:['After finishing, it is recommended to say the testimony of faith and ask Allah to make you among those who purify themselves.','بعد الفراغ يُستحب قول الشهادة وسؤال الله أن يجعلك من المتطهرين.'],say:['أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','Ashhadu an la ilaha illa Allah, wa ashhadu anna Muhammadan abduhu wa rasuluh. — I testify there is no god but Allah, and Muhammad is His servant and messenger.',''],count:'Once after wudu (recommended)',visual:'dua'}
 ],
 salah:[
  {scene:'stand',title:['Stand and face the Qibla','قف واستقبل القبلة'],detail:['Stand calmly facing the Qibla. Make the intention for the particular prayer in your heart. The obligatory prayers have different numbers of rakahs.','قف بسكينة مستقبلًا القبلة. انوِ الصلاة المعينة بقلبك. ولكل فريضة عدد ركعات معلوم.'],say:['','Intention is in the heart; no spoken formula is required.',''],count:'Rakahs: Fajr 2 • Dhuhr 4 • Asr 4 • Maghrib 3 • Isha 4',visual:'stand'},
  {scene:'takbir',title:['Begin with the opening takbir','ابدأ بتكبيرة الإحرام'],detail:['Raise your hands as taught in your tradition and begin the prayer. Then place your hands as you have learned.','ارفع يديك كما تعلمت وابدأ الصلاة، ثم ضع يديك على الصفة التي تعلمتها.'],say:['اللَّهُ أَكْبَرُ','Allahu akbar — Allah is the Greatest','Say once to begin.'],count:'1 time to begin',visual:'takbir'},
  {scene:'standing',title:['Stand and recite','قف واقرأ'],detail:['Recite Al-Fatihah in every rakah. In the first two rakahs, recite another passage from the Quran after it. Learn the recitation with a teacher if possible.','اقرأ الفاتحة في كل ركعة. وفي الركعتين الأوليين اقرأ بعدها ما تيسر من القرآن. تعلم التلاوة مع معلّم إن أمكن.'],say:['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ... الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ','Bismillahir-Rahmanir-Rahim … Alhamdu lillahi Rabbil-alamin. — In the name of Allah … All praise belongs to Allah, Lord of all worlds.','Recite all of Al-Fatihah once each rakah; then another Quran passage in the first two.'],count:'Al-Fatihah once in every rakah',visual:'standing'},
  {scene:'bow',title:['Bow (ruku)','اركع'],detail:['Say the takbir as you move into bowing. Bow with hands on knees and pause calmly in the position.','قل التكبير عند الانتقال إلى الركوع. اركع واضعًا يديك على ركبتيك واطمئن.'],say:['سُبْحَانَ رَبِّيَ الْعَظِيمِ','Subhana Rabbiyal-Azeem — Glory be to my Lord, the Magnificent','Commonly said 3 times while bowing.'],count:'Takbir once; glorification 3 times commonly',visual:'bow'},
  {scene:'rise',title:['Rise from bowing','ارفع من الركوع'],detail:['Rise until standing straight and pause.','ارفع حتى تعتدل قائمًا واطمئن.'],say:['سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ • رَبَّنَا وَلَكَ الْحَمْدُ','Sami Allahu liman hamidah — Allah hears those who praise Him. Rabbana wa lakal-hamd — Our Lord, to You belongs all praise.','Say the first while rising; then the second while standing.'],count:'Once each',visual:'rise'},
  {scene:'sujud',title:['Prostrate (sujud)','اسجد'],detail:['Say Allahu akbar as you go down. Prostrate with forehead and nose, both palms, both knees, and toes touching the ground. Pause calmly.','قل الله أكبر عند الهوي. اسجد على الجبهة والأنف والكفين والركبتين وأطراف القدمين، واطمئن.'],say:['سُبْحَانَ رَبِّيَ الْأَعْلَى','Subhana Rabbiyal-Ala — Glory be to my Lord, the Most High','Commonly said 3 times in each prostration.'],count:'2 prostrations in each rakah; glorification 3 times commonly',visual:'sujud'},
  {scene:'sit',title:['Sit between prostrations','اجلس بين السجدتين'],detail:['Rise saying Allahu akbar, sit calmly, then make the second prostration.','ارفع قائلًا الله أكبر، واجلس مطمئنًا، ثم اسجد السجدة الثانية.'],say:['رَبِّ اغْفِرْ لِي','Rabbighfir li — My Lord, forgive me','A supplication commonly said while sitting.'],count:'Once between the 2 prostrations',visual:'sit'},
  {scene:'repeat',title:['Complete the rakah and continue','أكمل الركعة وتابع'],detail:['Rise for the next rakah and repeat standing recitation, bowing, standing, and two prostrations. Fajr has 2 rakahs, Dhuhr and Asr 4, Maghrib 3, and Isha 4.','قم للركعة التالية وكرر القراءة والركوع والاعتدال والسجدتين. الفجر ركعتان، والظهر والعصر أربع، والمغرب ثلاث، والعشاء أربع.'],say:['اللَّهُ أَكْبَرُ','Allahu akbar — Allah is the Greatest','Say when moving between positions.'],count:'Repeat positions for the prayer’s total rakahs',visual:'stand'},
  {scene:'tashahhud',title:['Sit for tashahhud','اجلس للتشهد'],detail:['Sit after the second rakah; in a three- or four-rakah prayer, sit again in the final rakah. Recite the tashahhud. In the final sitting, send blessings upon the Prophet.','اجلس بعد الركعة الثانية، ثم في الركعة الأخيرة من الصلاة الثلاثية أو الرباعية. اقرأ التشهد، وفي الجلسة الأخيرة صلِّ على النبي.'],say:['التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ','At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh. As-salamu alayna wa ala ibadillahis-salihin. Ashhadu an la ilaha illa Allah, wa ashhadu anna Muhammadan abduhu wa rasuluh. — All greetings, prayers and good things belong to Allah. Peace be upon you, O Prophet, and Allah’s mercy and blessings. Peace be upon us and Allah’s righteous servants. I bear witness there is no god but Allah, and Muhammad is His servant and messenger.','In the final sitting, add the blessings upon the Prophet; wording has authentic variants.'],count:'Once in the sitting(s)',visual:'sit'},
  {scene:'salam',title:['End with salam','اختم بالتسليم'],detail:['Turn your face to the right and then the left, giving the greeting to end the prayer.','التفت بوجهك إلى اليمين ثم اليسار وسلّم لإنهاء الصلاة.'],say:['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ','Assalamu alaykum wa rahmatullah — Peace and Allah’s mercy be upon you','Say once to the right and once to the left.'],count:'2 greetings: right, then left',visual:'salam'}
 ]
};
function learningIllustration(scene){
 const poses={stand:'<path d="M200 110 L160 150 M200 110 L240 150"/>',takbir:'<path d="M200 110 L165 65 M200 110 L235 65"/>',standing:'<path d="M200 110 L190 145 M200 110 L210 145"/>',bow:'<path d="M160 112 L225 112 M180 114 L178 144 M215 112 L220 144"/><path d="M170 116 L218 116"/>',rise:'<path d="M200 110 L160 145 M200 110 L240 145"/>',sujud:'<path d="M170 165 L230 165 M176 166 L160 183 M222 166 L240 183"/><circle cx="157" cy="164" r="15"/>',sit:'<path d="M198 110 L180 155 L220 155 L240 170 M185 155 L160 170"/>',hands:'<path d="M200 110 L175 145 M200 110 L225 145"/>',face:'<path d="M200 112 L175 85 M200 112 L225 85"/>',arms:'<path d="M200 110 L150 128 M200 110 L250 128"/>',head:'<path d="M200 80 Q175 65 165 82 M200 80 Q225 65 235 82"/>',feet:'<path d="M190 165 L170 190 M210 165 L230 190"/>',dua:'<path d="M200 110 L175 85 M200 110 L225 85"/>',repeat:'<path d="M200 110 L160 145 M200 110 L240 145"/>',tashahhud:'<path d="M198 110 L180 155 L220 155 L240 170 M185 155 L160 170"/>',salam:'<path d="M200 110 L190 145 M200 110 L210 145"/>'};
 const wash=['hands','face','arms','feet'].includes(scene)?'<path d="M280 190h90v12h-90z M295 202v14h60v-14 M310 140q-8 12 0 18t0 18 M335 132q-8 12 0 18t0 18" fill="#d8edf0" stroke="#4f9aa0" stroke-width="4"/>':'';
 return `<svg class="learning-art" role="img" aria-label="Illustration of the same child demonstrating ${scene}" viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="250" rx="22" fill="#f3ecdf"/><path d="M25 210h350" stroke="#d6c8ad" stroke-width="3"/><path d="M70 196q130-35 260 0v22q-130 35-260 0z" fill="#dbeadf"/><circle cx="200" cy="71" r="31" fill="#9a5e3d"/><path d="M170 68q3-39 30-38 28 1 30 38l-8-12h-44z" fill="#1e5631"/><path d="M181 73h4m29 0h4" stroke="#27352d" stroke-width="4" stroke-linecap="round"/><path d="M193 88q7 6 14 0" fill="none" stroke="#75432e" stroke-width="3" stroke-linecap="round"/><path d="M166 117q34-18 68 0l18 65h-104z" fill="#2d6a4f"/><path d="${poses[scene]||poses.stand}" fill="none" stroke="#9a5e3d" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M184 180v28m32-28v28" stroke="#263d34" stroke-width="15" stroke-linecap="round"/>${wash}<circle cx="340" cy="55" r="21" fill="#c8a96a" opacity=".8"/><path d="M330 55h20m-10-10v20" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
}
function loadLearning(){const body=document.getElementById('learning-body'),ar=state.lang==='ar';let mode='wudu',index=0;const render=()=>{const steps=LEARNING_STEPS[mode],s=steps[index],illustration=mode==='wudu'?`<img class="learning-art" src="assets/learning/wudu-step-${s.image}.webp" alt="${s.title[ar?1:0]}">`:learningIllustration(s.scene);body.innerHTML=`<div class="learning-tabs"><button class="chip ${mode==='wudu'?'active':''}" data-mode="wudu">${ar?'الوضوء':'Wudu'}</button><button class="chip ${mode==='salah'?'active':''}" data-mode="salah">${ar?'الصلاة':'Salah'}</button></div><article class="ayah-card learning-card">${illustration}<h3>${s.title[ar?1:0]}</h3><p>${s.detail[ar?1:0]}</p><div class="learning-recitation"><span>${ar?'ماذا تقول':'What to say'}</span><strong class="arabic-text">${s.say[0]|| (ar?'لا يوجد ذكر محدد لكل مرة':'No specific phrase for each repetition')}</strong><p>${s.say[1]}</p><small>${s.say[2]}</small></div><div class="learning-count"><span>${ar?'العدد':'Count'}</span> ${s.count}</div><small>${index+1} / ${steps.length}</small></article><div class="learning-controls"><button class="btn-secondary" id="learn-prev" ${index===0?'disabled':''}>${ar?'السابق':'Previous'}</button><button class="btn-primary" id="learn-next">${index===steps.length-1?(ar?'ابدأ من جديد':'Start again'):(ar?'التالي':'Next')}</button></div><p class="subpage-note">${ar?'دليل تعليمي عام؛ بعض التفاصيل تختلف باختلاف المذاهب. غسل الأعضاء ثلاثًا مستحب، والمرة الواحدة تكفي لإيصال الماء للعضو الواجب غسله. يُرجى التعلم من وليّ أمر أو معلّم موثوق.':'General learning guide; some details vary by school. Washing limbs three times is recommended; one complete wash fulfills the washing requirement. Please learn with a trusted parent or teacher.'}</p><p class="learning-sources">${ar?'للمراجعة: ':'Sources: '}<a href="https://sunnah.com/bukhari:159" target="_blank" rel="noopener">${ar?'صفة الوضوء — صحيح البخاري 159':'Wudu description — Sahih al-Bukhari 159'}</a> · <a href="https://sunnah.com/nasai/12" target="_blank" rel="noopener">${ar?'صفة الصلاة — سنن النسائي':'Prayer description — Sunan an-Nasa’i'}</a></p>`;body.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;index=0;render();});document.getElementById('learn-prev').onclick=()=>{index=Math.max(0,index-1);render();};document.getElementById('learn-next').onclick=()=>{index=index===steps.length-1?0:index+1;render();};};render();}
