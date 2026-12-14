export interface TajweedRule {
  id: string;
  category: 'noon' | 'meem' | 'madd' | 'qalqalah';
  titleEn: string;
  titleAr: string;
  letters: string;
  descEn: string;
  descAr: string;
  exampleAr: string;
  exampleRef: string;
  audioSurah: number;
  audioAyah: number;
}

export interface KnowledgeChapter {
  id: string;
  titleEn: string;
  titleAr: string;
  periodEn: string;
  periodAr: string;
  bodyEn: string;
  bodyAr: string;
  lessonEn: string;
  lessonAr: string;
}

export interface ManasikStep {
  id: string;
  type: 'both' | 'umrah' | 'hajj';
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  duaAr: string;
  duaEn: string;
}

export interface KidsQuizQuestion {
  id: string;
  qEn: string;
  qAr: string;
  optionsEn: string[];
  optionsAr: string[];
  correctIndex: number;
  noteEn: string;
  noteAr: string;
}

export const TAJWEED_RULES: TajweedRule[] = [
  {
    id: 'izhar',
    category: 'noon',
    titleEn: 'Al-Izhar (Clear Pronunciation)',
    titleAr: 'الإظهار الحلقي',
    letters: 'ء هـ ع ح غ خ',
    descEn: 'When Noon Sakinah (نْ) or Tanween is followed by one of the six throat letters, pronounce the Noon clearly without nasalization (Ghunnah). Notice «مَّنْ خَشِيَ» (Noon Sakinah before Kha خ).',
    descAr: 'إذا جاء بعد النون الساكنة أو التنوين أحد حروف الحلق الستة، تُنطق النون بوضوح من غير غنّة زائدة، كما في «مَّنْ خَشِيَ» (النون الساكنة قبل الخاء).',
    exampleAr: 'مَّنْ خَشِيَ الرَّحْمَٰنَ بِالْغَيْبِ وَجَاءَ بِقَلْبٍ مُّنِيبٍ',
    exampleRef: 'Surah Qaf 50:33',
    audioSurah: 50,
    audioAyah: 33,
  },
  {
    id: 'idgham-ghunnah',
    category: 'noon',
    titleEn: 'Idgham with Ghunnah (Merging)',
    titleAr: 'الإدغام بغنّة',
    letters: 'ي ن م و',
    descEn: 'Merge Noon Sakinah or Tanween smoothly into ي، ن، م، و with a 2-count nasal hum (Ghunnah), as in «فَمَن يَعْمَلْ» and «خَيْرًا يَرَهُ».',
    descAr: 'إدخال النون الساكنة أو التنوين في أحد حروف (ينمو) بحيث يصيران حرفاً واحداً مشدداً مع غنّة بمقدار حركتين، كما في «فَمَن يَعْمَلْ» و«خَيْرًا يَرَهُ».',
    exampleAr: 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ',
    exampleRef: 'Surah Az-Zalzalah 99:7',
    audioSurah: 99,
    audioAyah: 7,
  },
  {
    id: 'iqlab',
    category: 'noon',
    titleEn: 'Al-Iqlab (Conversion to Meem)',
    titleAr: 'الإقلاب',
    letters: 'ب',
    descEn: 'When Noon Sakinah or Tanween meets the letter Ba (ب), convert the Noon sound into a light Meem (م) held with a 2-count Ghunnah, as in «أَنۢ بُورِكَ».',
    descAr: 'قلب النون الساكنة أو التنوين ميماً مخفاة مع غنّة بمقدار حركتين عند ملاقاة حرف الباء، كما في «أَنۢ بُورِكَ».',
    exampleAr: 'فَلَمَّا جَاءَهَا نُودِيَ أَنۢ بُورِكَ مَن فِي النَّارِ وَمَنْ حَوْلَهَا وَسُبْحَانَ اللَّهِ رَبِّ الْعَالَمِينَ',
    exampleRef: 'Surah An-Naml 27:8',
    audioSurah: 27,
    audioAyah: 8,
  },
  {
    id: 'ikhfa',
    category: 'noon',
    titleEn: 'Al-Ikhfa (Concealment)',
    titleAr: 'الإخفاء الحقيقي',
    letters: 'ص ذ ث ك ج ش ق س د ط ز ف ت ض ظ',
    descEn: 'Pronounce Noon Sakinah or Tanween in a middle state between Izhar and Idgham, accompanied by a 2-count Ghunnah before the remaining 15 letters, as in «الْإِنسَانَ».',
    descAr: 'النطق بالنون الساكنة أو التنوين بحالة وسط بين الإظهار والإدغام مع بقاء الغنّة بمقدار حركتين عند الحروف الخمسة عشر، كما في «الْإِنسَانَ».',
    exampleAr: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ',
    exampleRef: 'Surah Al-Asr 103:2',
    audioSurah: 103,
    audioAyah: 2,
  },
  {
    id: 'meem-ikhfa',
    category: 'meem',
    titleEn: 'Ikhfa Shafawi (Labial Concealment)',
    titleAr: 'الإخفاء الشفوي',
    letters: 'ب',
    descEn: 'When Meem Sakinah (مْ) is followed by Ba (ب), lightly touch the lips without pressing tightly and hold a 2-count Ghunnah, as in «تَرْمِيهِم بِحِجَارَةٍ».',
    descAr: 'إذا جاء بعد الميم الساكنة حرف الباء تُخفى الميم مع غنّة حركتين بإطباق لطيف للشفتين، كما في «تَرْمِيهِم بِحِجَارَةٍ».',
    exampleAr: 'تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ',
    exampleRef: 'Surah Al-Fil 105:4',
    audioSurah: 105,
    audioAyah: 4,
  },
  {
    id: 'meem-idgham',
    category: 'meem',
    titleEn: 'Idgham Shafawi (Labial Merging)',
    titleAr: 'إدغام المثلين الصغير',
    letters: 'م',
    descEn: 'When Meem Sakinah (مْ) meets another Meem (م), merge both into one emphasized Meem with a full 2-count Ghunnah, as in «أَطْعَمَهُم مِّن جُوعٍ».',
    descAr: 'إذا وقعت الميم المتحركة بعد الميم الساكنة تُدغمان لتصيرا ميماً واحدة مشددة بغنّة حركتين، كما في «أَطْعَمَهُم مِّن جُوعٍ».',
    exampleAr: 'الَّذِي أَطْعَمَهُم مِّن جُوعٍ وَآمَنَهُم مِّنْ خَوْفٍ',
    exampleRef: 'Surah Quraysh 106:4',
    audioSurah: 106,
    audioAyah: 4,
  },
  {
    id: 'qalqalah',
    category: 'qalqalah',
    titleEn: 'Al-Qalqalah (Echoing Bounce)',
    titleAr: 'القلقلة',
    letters: 'ق ط ب ج د',
    descEn: 'When any of the five Qalqalah letters carries a Sukoon (or is paused upon at the end of a verse), release it with a crisp echoing bounce, as in «أَحَدٌ» on pause.',
    descAr: 'اضطراب المخرج عند النطق بالحرف الساكن من حروف (قطب جد) حتى يُسمع له نبرة قوية، وتكون كبرى عند الوقف كما في «أَحَدٌ».',
    exampleAr: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    exampleRef: 'Surah Al-Ikhlas 112:1',
    audioSurah: 112,
    audioAyah: 1,
  },
  {
    id: 'madd-muttasil',
    category: 'madd',
    titleEn: 'Madd Wajib Muttasil (Connected Elongation)',
    titleAr: 'المد الواجب المتصل',
    letters: 'ا و ي + ء',
    descEn: 'When a Madd letter (ا، و، ي) is followed by a Hamzah (ء) within the same word, elongate the vowel for 4 to 5 counts, as in «جَاءَ».',
    descAr: 'أن يأتي حرف المد وبعده همزة في نفس الكلمة، ويمد وجوباً بمقدار ٤ أو ٥ حركات، كما في كلمة «جَاءَ».',
    exampleAr: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
    exampleRef: 'Surah An-Nasr 110:1',
    audioSurah: 110,
    audioAyah: 1,
  },
];

export const SEERAH_CHAPTERS: KnowledgeChapter[] = [
  {
    id: 'birth-makkah',
    titleEn: 'Early Life & Trustworthiness in Makkah',
    titleAr: 'المولد والنشأة والصادق الأمين',
    periodEn: 'Year of the Elephant (570 CE)',
    periodAr: 'عام الفيل — مكة المكرمة',
    bodyEn: 'Born in Makkah to Abdullah and Aminah, Muhammad ﷺ grew up under the care of his grandfather Abdul-Muttalib and his uncle Abu Talib. Known throughout Quraysh as Al-Sadiq Al-Amin (The Truthful and Trustworthy), he arbitrated disputes with fairness—most famously placing the Black Stone back into the Kaaba on a shared cloak so every tribe shared the honor.',
    bodyAr: 'وُلد النبي محمد ﷺ في مكة المكرمة عام الفيل، ونشأ يتيماً في كفالة جده عبد المطلب ثم عمه أبي طالب. عُرف بين قريش بالصادق الأمين، واشتهر بحكمته حين وضع الحجر الأسود في رداء ورفعته القبائل معاً منعاً للخلاف.',
    lessonEn: 'Integrity and gentle character build trust long before calling people to truth.',
    lessonAr: 'الأمانة وحسن الخلق هما الأساس الراسخ قبل الدعوة والقيادة.',
  },
  {
    id: 'cave-hira',
    titleEn: 'First Revelation in Cave Hira',
    titleAr: 'نزول الوحي في غار حراء',
    periodEn: '610 CE — Age 40',
    periodAr: 'رمضان — غار حراء',
    bodyEn: 'While contemplating in Cave Hira during Ramadan, Angel Jibreel brought the first verses of Surah Al-Alaq: "Read in the name of your Lord who created." Shaken by the weight of the moment, he returned to Khadijah (RA), who comforted him with certainty that Allah would never disgrace a man who upholds kinship, helps the weak, and honors guests.',
    bodyAr: 'بينما كان النبي ﷺ يتعبد في غار حراء نزل جبريل عليه السلام بأول آيات القرآن: ﴿اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ﴾. فعاد إلى السيدة خديجة رضي الله عنها فثبّتته وبشّرته بأن الله لا يخزيه أبداً لصِدقه وإكرامه الضيف وإعانته المحتاج.',
    lessonEn: 'Knowledge begins with reading in Allah’s name, supported by righteous family.',
    lessonAr: 'بدأت الرسالة بالأمر بالقراءة باسم الله، وبمؤازرة البيت الصالح.',
  },
  {
    id: 'hijrah',
    titleEn: 'The Migration (Hijrah) to Madinah',
    titleAr: 'الهجرة المباركة إلى المدينة المنورة',
    periodEn: '622 CE — 1 AH',
    periodAr: 'السنة الأولى للهجرة',
    bodyEn: 'After thirteen years of patient endurance in Makkah and the loss of Khadijah and Abu Talib, Allah permitted the believers to migrate to Madinah. Accompanied by Abu Bakr Al-Siddiq (RA) in Cave Thawr, the Prophet ﷺ reassured him: "Do not grieve; indeed Allah is with us." In Madinah, he immediately built the Mosque and established brotherhood between the Muhajirun and Ansar.',
    bodyAr: 'بعد ثلاثة عشر عاماً من الصبر والثبات في مكة، هاجر النبي ﷺ مع صاحبه أبي بكر الصديق رضي الله عنه إلى المدينة المنورة، وقال له في غار ثور: ﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾. وفور وصوله بنى المسجد النبوي وآخى بين المهاجرين والأنصار.',
    lessonEn: 'Reliance on Allah paired with careful planning opens new horizons.',
    lessonAr: 'التوكل الصادق مع الأخذ بالأسباب يفتح آفاق التمكين وبناء المجتمع.',
  },
  {
    id: 'makkah-conquest',
    titleEn: 'Mercy at the Opening of Makkah',
    titleAr: 'فتح مكة والعفو العام',
    periodEn: '630 CE — 8 AH',
    periodAr: 'رمضان ٨ هـ',
    bodyEn: 'Entering Makkah peacefully with ten thousand companions, the Prophet ﷺ lowered his head in humility before Allah, cleared the Kaaba of idols, and addressed the people who had persecuted Muslims for years: "Go, for you are free." Hearts opened in waves as the Arabian Peninsula embraced Islam.',
    bodyAr: 'دخل النبي ﷺ مكة فاتحاً متواضعاً مطأطئاً رأسه شكراً لله، فطهر الكعبة من الأصنام، وقال لأهل مكة بعد سنوات الأذى: «اذهبوا فأنتم الطلقاء»، فدخل الناس في دين الله أفواجاً.',
    lessonEn: 'True strength shows mercy and forgiveness when power is completely in hand.',
    lessonAr: 'القوة الحقيقية تتجلى في العفو والتواضع عند المقدرة.',
  },
  {
    id: 'farewell-sermon',
    titleEn: 'The Farewell Pilgrimage',
    titleAr: 'حجة الوداع وخطبة عرفة',
    periodEn: '632 CE — 10 AH',
    periodAr: 'ذو الحجة ١٠ هـ',
    bodyEn: 'Standing on Mount Arafah before over a hundred thousand Muslims, the Prophet ﷺ proclaimed the sacredness of life, property, and honor, abolished racial superiority ("An Arab has no superiority over a non-Arab except by piety"), urged kindness to women, and left behind the Quran and his Sunnah as an eternal guide.',
    bodyAr: 'وقف النبي ﷺ في صعيد عرفات أمام أكثر من مئة ألف مسلم معلناً حرمة الدماء والأموال والأعراض، ومقرراً المساواة: «لا فضل لعربي على أعجمي إلا بالتقوى»، وموصياً بالنساء خيراً، ومؤكداً التمسك بالكتاب والسنة.',
    lessonEn: 'Human dignity rests on righteousness and justice for every person.',
    lessonAr: 'كرامة الإنسان في التقوى والعدل وصون الحقوق.',
  },
];

export const PROPHETS_STORIES: KnowledgeChapter[] = [
  {
    id: 'adam',
    titleEn: 'Prophet Adam (AS) — Repentance & Stewardship',
    titleAr: 'قصة آدم عليه السلام',
    periodEn: 'Surah Al-Baqarah · Al-Araf',
    periodAr: 'سورة البقرة والأعراف',
    bodyEn: 'Allah fashioned Adam (AS) with honor, taught him the names of all things, and made humanity stewards on earth. When Adam and Hawwa erred after Shaytan’s whisper, they turned immediately to Allah in sincere repentance: "Our Lord, we have wronged ourselves; if You do not forgive us and have mercy upon us, we will surely be among the losers." Allah accepted their repentance and guided them.',
    bodyAr: 'كرّم الله آدم عليه السلام وعلمه الأسماء كلها وجعله خليفة في الأرض. وحين أخطأ وابتعد عن النهي بوسوسة الشيطان، بادر بالتوبة والإنابة قائلاً: ﴿رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ﴾، فتاب الله عليه وهداه.',
    lessonEn: 'Never despair after a mistake—sincere Tawbah restores closeness to Allah.',
    lessonAr: 'باب التوبة مفتوح دائماً لمن اعترف بذنبه وأناب إلى ربه.',
  },
  {
    id: 'nuh',
    titleEn: 'Prophet Nuh (AS) — Centuries of Patience',
    titleAr: 'قصة نوح عليه السلام',
    periodEn: 'Surah Nuh · Hud',
    periodAr: 'سورة نوح وهود',
    bodyEn: 'Nuh (AS) called his people night and day for 950 years with patience and compassion. Only a small faithful group believed. By Allah’s command, he built the Ark and saved the believers when the great flood covered the land, establishing a lasting symbol of steadfastness in truth.',
    bodyAr: 'دعا نوح عليه السلام قومه ليلاً ونهاراً تسعمئة وخمسين عاماً بصبرٍ وحكمة، فلم يؤمن معه إلا قليل. فأوحى الله إليه أن يصنع الفلك، ونجّاه والمؤمنين من الطوفان العظيم.',
    lessonEn: 'Remain steadfast in goodness even when few stand beside you.',
    lessonAr: 'الثبات على الحق لا يُقاس بكثرة الأتباع بل بصدق الاستقامة.',
  },
  {
    id: 'ibrahim',
    titleEn: 'Prophet Ibrahim (AS) — Friend of Allah (Khalilullah)',
    titleAr: 'قصة إبراهيم الخليل عليه السلام',
    periodEn: 'Surah Al-Anbiya · Al-Baqarah',
    periodAr: 'سورة الأنبياء والبقرة',
    bodyEn: 'Searching for truth from youth, Ibrahim (AS) rejected idol worship and trusted Allah completely even when cast into a blazing fire—which Allah commanded to become "coolness and peace." Together with his son Ismail (AS), he raised the foundations of the Sacred Kaaba and prayed for a community devoted to Allah.',
    bodyAr: 'رفض إبراهيم عليه السلام عبادة الأصنام منذ شبابه وواجه قومه بالحجة، فنجّاه الله من النار وجعلها برداً وسلاماً عليه. ثم بنى مع ابنه إسماعيل عليه السلام قواعد الكعبة المشرفة ودعا الله أن يتقبل منهما.',
    lessonEn: 'Pure Tawhid turns fear into unshakable peace.',
    lessonAr: 'التوحيد الخالص يبدل الخوف أمناً والابتلاء رحمة.',
  },
  {
    id: 'yusuf',
    titleEn: 'Prophet Yusuf (AS) — Patience & Forgiveness',
    titleAr: 'قصة يوسف عليه السلام',
    periodEn: 'Surah Yusuf',
    periodAr: 'سورة يوسف (أحسن القصص)',
    bodyEn: 'Thrown into a dark well by his brothers, sold into slavery, and imprisoned unjustly despite his integrity, Yusuf (AS) never lost faith or moral excellence. Years later, as minister of Egypt during famine, he forgave his brothers saying: "No blame will there be upon you today; may Allah forgive you."',
    bodyAr: 'تدرّج يوسف عليه السلام من البئر إلى الرق ثم السجن ظلماً، فصبر واتقى وعفّ، حتى مكّن الله له في خزائن الأرض، وحين جاءه إخوته محتاجين عفا عنهم قائلاً: ﴿لَا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ يَغْفِرُ اللَّهُ لَكُمْ﴾.',
    lessonEn: 'Taqwa and patience turn trials into elevation, and forgiveness heals broken families.',
    lessonAr: 'التقوى والصبر مفتاح التمكين، والعفو يجمع الشمل بعد الفراق.',
  },
  {
    id: 'musa',
    titleEn: 'Prophet Musa (AS) — Courage Against Tyranny',
    titleAr: 'قصة موسى عليه السلام',
    periodEn: 'Surah Taha · Al-Qasas',
    periodAr: 'سورة طه والقصص',
    bodyEn: 'Protected as an infant in the Nile and raised right inside Pharaoh’s palace, Musa (AS) was chosen at Mount Tur to confront oppression with clear truth and gentle speech. Trapped between Pharaoh’s army and the sea, Musa declared: "No! Indeed with me is my Lord; He will guide me"—and Allah parted the sea.',
    bodyAr: 'حفظ الله موسى عليه السلام رضيعاً في اليم ثم اصطفاه في الطور لمواجهة طغيان فرعون بالحق والقول اللين. وحين حوصر بين البحر وجيش فرعون قال بيقين: ﴿كَلَّا إِنَّ مَعِيَ رَبِّي سَيَهْدِينِ﴾، فانفلق البحر له ولقومه.',
    lessonEn: 'When every worldly path closes, certainty in Allah opens a way.',
    lessonAr: 'اليقين بمعية الله يفتح طريق النجاة حين تنقطع الأسباب.',
  },
  {
    id: 'isa',
    titleEn: 'Prophet Isa (AS) — Miracles & Devotion',
    titleAr: 'قصة عيسى عليه السلام',
    periodEn: 'Surah Maryam · Aal-Imran',
    periodAr: 'سورة مريم وآل عمران',
    bodyEn: 'Born miraculously to the pious Maryam (AS), Isa (AS) spoke from the cradle declaring himself a servant and prophet of Allah. By Allah’s permission, he healed the blind and leper, called the Children of Israel back to sincerity and mercy, and foretold the coming of Ahmad (Muhammad ﷺ).',
    bodyAr: 'وُلد عيسى عليه السلام بمعجزة من السيدة مريم الصديقة، فتكلم في المهد معلناً عبوديته لله ونبوته، وأيده الله بالمعجزات لإحياء القلوب بالرحمة والتقوى، وبشّر برسول يأتي من بعده اسمه أحمد ﷺ.',
    lessonEn: 'True spirituality unites humility before Allah with compassion for people.',
    lessonAr: 'عبادة الله الخالصة تقترن بالرحمة والتواضع ولين الجانب.',
  },
];

export const MANASIK_STEPS: ManasikStep[] = [
  {
    id: 'ihram',
    type: 'both',
    titleEn: '1. Ihram & Talbiyah at the Miqat',
    titleAr: '١. الإحرام والتلبية من الميقات',
    summaryEn: 'Perform Ghusl, wear clean Ihram garments (men: two white unstitched cloths; women: modest everyday attire), make intention for Umrah or Hajj, and recite the Talbiyah.',
    summaryAr: 'الاغتسال والتطيب في البدن قبل عقد النية، ولبس الإحرام، ثم النية عند الميقات والإكثار من التلبية.',
    duaAr: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    duaEn: 'Here I am, O Allah, here I am. You have no partner; all praise, grace, and dominion belong to You.',
  },
  {
    id: 'tawaf',
    type: 'both',
    titleEn: '2. Tawaf Around the Kaaba (7 Rounds)',
    titleAr: '٢. الطواف حول الكعبة (٧ أشواط)',
    summaryEn: 'Perform Wudu. Begin at the Black Stone corner with the Kaaba on your left and complete 7 anti-clockwise circuits while making heartfelt Dua. Pray 2 Rak’ahs near Maqam Ibrahim afterward and drink Zamzam.',
    summaryAr: 'الطواف سبعة أشواط ابتداءً من الحجر الأسود وجعل الكعبة عن اليسار، مع الإكثار من الذكر والدعاء، ثم صلاة ركعتين خلف مقام إبراهيم وشرب ماء زمزم.',
    duaAr: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    duaEn: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the Fire.',
  },
  {
    id: 'sai',
    type: 'both',
    titleEn: '3. Sa’i Between Safa & Marwah (7 Laps)',
    titleAr: '٣. السعي بين الصفا والمروة (٧ أشواط)',
    summaryEn: 'Begin at Mount Safa facing the Kaaba with Dua, walk to Marwah (lap 1), and return to Safa (lap 2), completing 7 laps ending at Marwah.',
    summaryAr: 'البدء بالصفا والدعاء متجهاً إلى الكعبة، ثم المشي إلى المروة (شوط) والعودة إلى الصفا (شوط) حتى إتمام سبعة أشواط تنتهي بالمروة.',
    duaAr: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ • لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ أَنْجَزَ وَعْدَهُ',
    duaEn: 'Indeed, Safa and Marwah are among the symbols of Allah. There is no deity except Allah alone.',
  },
  {
    id: 'halq-umrah',
    type: 'umrah',
    titleEn: '4. Shaving or Trimming Hair (Halq / Taqsir)',
    titleAr: '٤. الحلق أو التقصير والتحلل من العمرة',
    summaryEn: 'Men shave or evenly trim their hair; women trim about a fingertip’s length from the ends. Your Umrah is complete.',
    summaryAr: 'حلق الرجل شعره أو تقصيره، وتقصير المرأة قدر أنملة من أطراف شعرها، وبذلك تتحلل من العمرة.',
    duaAr: 'اللَّهُمَّ تَقَبَّلْ مِنَّا وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
    duaEn: 'O Allah, accept from us and turn to us in mercy.',
  },
  {
    id: 'mina-tarwiyah',
    type: 'hajj',
    titleEn: '4. Day of Tarwiyah in Mina (8th Dhul-Hijjah)',
    titleAr: '٤. يوم التروية بمنى (٨ ذو الحجة)',
    summaryEn: 'Enter Ihram for Hajj (if Tamattu), proceed to Mina, and pray Dhuhr, Asr, Maghrib, Isha, and Fajr shortened (Qasr) in their proper times.',
    summaryAr: 'التوجه إلى منى يوم الثامن من ذي الحجة وصلاة الظهر والعصر والمغرب والعشاء والفجر قصراً في أوقاتها.',
    duaAr: 'لَبَّيْكَ اللَّهُمَّ حَجًّا',
    duaEn: 'Here I am, O Allah, for Hajj.',
  },
  {
    id: 'arafah',
    type: 'hajj',
    titleEn: '5. Standing at Arafah & Muzdalifah (9th Dhul-Hijjah)',
    titleAr: '٥. الوقوف بعرفة والمبيت بمزدلفة (٩ ذو الحجة)',
    summaryEn: 'Stand at Arafah from Dhuhr until sunset engaged in sincere Dua and Istighfar—the pillar of Hajj. After sunset, depart calmly for Muzdalifah, pray Maghrib & Isha combined, and rest until Fajr.',
    summaryAr: 'الوقوف بعرفات من الزوال إلى غروب الشمس والاجتهاد في الدعاء والذكر، ثم النفور إلى مزدلفة وصلاة المغرب والعشاء جمعاً والمبيت بها.',
    duaAr: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    duaEn: 'None has the right to be worshipped except Allah alone; His is the dominion and praise, and He is over all things capable.',
  },
  {
    id: 'eid-jamarat',
    type: 'hajj',
    titleEn: '6. Eid Day, Jamarat, Tawaf al-Ifadah & Tashreeq',
    titleAr: '٦. رمي الجمرات والنحر وطواف الإفاضة',
    summaryEn: 'On 10th Dhul-Hijjah: stone Jamrat al-Aqabah (7 pebbles), offer sacrifice (Hady), shave/trim hair, perform Tawaf al-Ifadah & Sa’i, then complete stoning the 3 Jamarat during the Days of Tashreeq.',
    summaryAr: 'رمي جمرة العقبة بسبع حصيات، ثم الهدي والحلق أو التقصير وطواف الإفاضة والسعي، ثم رمي الجمرات الثلاث أيام التشريق.',
    duaAr: 'بِسْمِ اللَّهِ، اللَّهُ أَكْبَرُ',
    duaEn: 'In the name of Allah, Allah is the Greatest.',
  },
];

export const KIDS_QUIZ_QUESTIONS: KidsQuizQuestion[] = [
  {
    id: 'q1',
    qEn: 'What do we say right before starting Wudu?',
    qAr: 'ماذا نقول عند بداية الوضوء؟',
    optionsEn: ['Alhamdulillah', 'Bismillah', 'SubhanAllah', 'Allahu Akbar'],
    optionsAr: ['الحمد لله', 'بسم الله', 'سبحان الله', 'الله أكبر'],
    correctIndex: 1,
    noteEn: 'We say Bismillah before washing our hands.',
    noteAr: 'نقول (بسم الله) عند البدء بالوضوء وغسل الكفين.',
  },
  {
    id: 'q2',
    qEn: 'How many daily obligatory prayers (Fard Salah) are there?',
    qAr: 'كم عدد الصلوات المفروضة في اليوم والليلة؟',
    optionsEn: ['3 prayers', '4 prayers', '5 prayers', '7 prayers'],
    optionsAr: ['٣ صلوات', '٤ صلوات', '٥ صلوات', '٧ صلوات'],
    correctIndex: 2,
    noteEn: 'Fajr, Dhuhr, Asr, Maghrib, and Isha — 5 daily prayers!',
    noteAr: 'الفجر والظهر والعصر والمغرب والعشاء — خمس صلوات في اليوم والليلة.',
  },
  {
    id: 'q3',
    qEn: 'Which Surah is known as the Mother of the Quran and recited in every Rak’ah?',
    qAr: 'ما السورة التي نقرؤها في كل ركعة من الصلاة؟',
    optionsEn: ['Al-Ikhlas', 'Al-Fatihah', 'Al-Kawthar', 'Al-Falaq'],
    optionsAr: ['سورة الإخلاص', 'سورة الفاتحة', 'سورة الكوثر', 'سورة الفلق'],
    correctIndex: 1,
    noteEn: 'Surah Al-Fatihah (The Opening) is recited in every Rak’ah.',
    noteAr: 'سورة الفاتحة هي أم القرآن وتُقرأ في كل ركعة.',
  },
  {
    id: 'q4',
    qEn: 'During Wudu, how many times do we usually wash our face and arms?',
    qAr: 'كم مرة نغسل الوجه واليدين إلى المرفقين في الوضوء؟',
    optionsEn: ['Once', 'Twice', '3 times', '5 times'],
    optionsAr: ['مرة واحدة', 'مرتين', '٣ مرات', '٥ مرات'],
    correctIndex: 2,
    noteEn: 'Washing each limb 3 times follows the Sunnah of the Prophet ﷺ without wasting water.',
    noteAr: 'غسل الأعضاء ثلاث مرات من السنة مع عدم الإسراف في الماء.',
  },
  {
    id: 'q5',
    qEn: 'Which direction do all Muslims face when praying?',
    qAr: 'إلى أي جهة يتوجه المسلمون عند الصلاة؟',
    optionsEn: ['Always East', 'The Qibla (Kaaba in Makkah)', 'Always North', 'The nearest mountain'],
    optionsAr: ['الشرق دائماً', 'القبلة (الكعبة المشرفة في مكة)', 'الشمال دائماً', 'أقرب جبل'],
    correctIndex: 1,
    noteEn: 'Every Muslim faces the Sacred Kaaba in Makkah during Salah.',
    noteAr: 'يتوجه المسلمون جميعاً إلى الكعبة المشرفة في مكة المكرمة.',
  },
  {
    id: 'q6',
    qEn: 'What do we say when bowing in Ruku?',
    qAr: 'ماذا نقول أثناء الركوع في الصلاة؟',
    optionsEn: ['Subhana Rabbiyal-Azim', 'Subhana Rabbiyal-A’la', 'Sami’Allahu liman hamidah', 'Astaghfirullah'],
    optionsAr: ['سبحان ربي العظيم', 'سبحان ربي الأعلى', 'سمع الله لمن حمده', 'أستغفر الله'],
    correctIndex: 0,
    noteEn: 'In Ruku we say Subhana Rabbiyal-Azim, and in Sujud we say Subhana Rabbiyal-A’la.',
    noteAr: 'في الركوع نقول سبحان ربي العظيم، وفي السجود نقول سبحان ربي الأعلى.',
  },
  {
    id: 'q7',
    qEn: 'How many months are in the Islamic Hijri calendar?',
    qAr: 'كم شهراً في السنة الهجرية؟',
    optionsEn: ['10 months', '12 months', '13 months', '11 months'],
    optionsAr: ['١٠ أشهر', '١٢ شهراً', '١٣ شهراً', '١١ شهراً'],
    correctIndex: 1,
    noteEn: 'The Hijri lunar calendar has 12 months starting with Muharram.',
    noteAr: 'السنة الهجرية ١٢ شهراً قمرياً تبدأ بشهر محرم.',
  },
  {
    id: 'q8',
    qEn: 'Which blessed month do Muslims fast from dawn until sunset?',
    qAr: 'ما الشهر المبارك الذي يصومه المسلمون من الفجر حتى المغرب؟',
    optionsEn: ['Shawwal', 'Rajab', 'Ramadan', 'Safar'],
    optionsAr: ['شوال', 'رجب', 'رمضان', 'صفر'],
    correctIndex: 2,
    noteEn: 'Fasting in the month of Ramadan is the fourth pillar of Islam.',
    noteAr: 'صيام شهر رمضان المبارك هو الركن الرابع من أركان الإسلام.',
  },
];

export const KIDS_GOOD_DEEDS = [
  { id: 'deed-wudu', en: 'Made neat Wudu without wasting water', ar: 'توضأتُ بإتقان دون إسراف في الماء' },
  { id: 'deed-salah', en: 'Prayed on time with calm focus', ar: 'صليتُ في الوقت بخشوع' },
  { id: 'deed-quran', en: 'Read or listened to a Surah of the Quran', ar: 'قرأتُ أو استمعتُ لسورة من القرآن' },
  { id: 'deed-parents', en: 'Helped and spoke kindly to my parents', ar: 'أطعتُ والديّ وساعدتهما بلطف' },
  { id: 'deed-bismillah', en: 'Said Bismillah before eating & Alhamdulillah after', ar: 'قلتُ بسم الله قبل الأكل والحمد لله بعده' },
  { id: 'deed-athkar', en: 'Recited morning or bedtime Athkar', ar: 'قرأتُ أذكار الصباح أو النوم' },
];
