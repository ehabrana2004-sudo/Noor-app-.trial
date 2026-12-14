export interface RuqyahItem {
  id: string;
  section: 'quran' | 'sunnah';
  titleAr: string;
  titleEn: string;
  arabic: string;
  english: string;
  sourceAr: string;
  sourceEn: string;
  repeat: number;
  noteAr?: string;
  noteEn?: string;
}

export interface SituationalDuaEntry {
  id: string;
  arabic: string;
  english: string;
  sourceAr: string;
  sourceEn: string;
  repeat: number;
}

export interface SituationalDuaCategory {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  duas: SituationalDuaEntry[];
}

export const RUQYAH_ITEMS: RuqyahItem[] = [
  {
    id: 'fatihah',
    section: 'quran',
    titleAr: 'سورة الفاتحة (أم الكتاب والشفاء)',
    titleEn: 'Surah Al-Fatihah (The Opener & Ruqyah Foundation)',
    arabic:
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    english:
      'In the name of Allah, the Entirely Merciful, the Especially Merciful. All praise belongs to Allah, Lord of the worlds... Guide us to the straight path.',
    sourceAr: 'سورة الفاتحة (١–٧) · صحيح البخاري',
    sourceEn: 'Surah Al-Fatihah (1:1–7) · Sahih al-Bukhari',
    repeat: 1,
    noteAr: 'سماها النبي ﷺ رقية في حديث أبي سعيد الخدري رضي الله عنه.',
    noteEn: 'Affirmed as a healing Ruqyah by Prophet Muhammad ﷺ in Sahih al-Bukhari.',
  },
  {
    id: 'kursi',
    section: 'quran',
    titleAr: 'آية الكرسي (أعظم آية للحفظ والتحصين)',
    titleEn: 'Ayat al-Kursi (Protection & Divine Sovereignty)',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    english:
      'Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep... And He is the Most High, the Most Great.',
    sourceAr: 'سورة البقرة (٢٥٥) · صحيح البخاري',
    sourceEn: 'Surah Al-Baqarah (2:255) · Sahih al-Bukhari',
    repeat: 1,
  },
  {
    id: 'baqarah-end',
    section: 'quran',
    titleAr: 'خواتيم سورة البقرة (الآيتان الكافيتان)',
    titleEn: 'Last Two Verses of Surah Al-Baqarah',
    arabic:
      'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    english:
      'The Messenger has believed in what was revealed to him from his Lord, and so have the believers... Allah does not charge a soul except with that within its capacity.',
    sourceAr: 'سورة البقرة (٢٨٥–٢٨٦) · متفق عليه',
    sourceEn: 'Surah Al-Baqarah (2:285–286) · Agreed Upon',
    repeat: 1,
  },
  {
    id: 'muawwidhat',
    section: 'quran',
    titleAr: 'المعوذات (الإخلاص والفلق والناس)',
    titleEn: 'Al-Mu’awwidhat (Surahs Al-Ikhlas, Al-Falaq & An-Nas)',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ\n\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ\n\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    english:
      'Say, He is Allah, One... Say, I seek refuge in the Lord of daybreak... Say, I seek refuge in the Lord of mankind.',
    sourceAr: 'السور ١١٢، ١١٣، ١١٤ · متفق عليه (٣ مرات)',
    sourceEn: 'Surahs 112, 113, 114 · Agreed Upon (3×)',
    repeat: 3,
    noteAr: 'كان النبي ﷺ يجمع كفيه عند المرض أو النوم وينفث فيهما ويقرأ المعوذات ويمسح جسده ثلاثاً.',
    noteEn: 'Prophet Muhammad ﷺ used to recite these 3 times, blow gently into his palms, and wipe over the body.',
  },
  {
    id: 'quran-shifa',
    section: 'quran',
    titleAr: 'آيات الشفاء والرحمة من القرآن',
    titleEn: 'Quranic Verses of Healing & Relief',
    arabic:
      'وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِلْمُؤْمِنِينَ ۝ وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ ۝ قُلْ هُوَ لِلَّذِينَ آمَنُوا هُدًى وَشِفَاءٌ',
    english:
      'And We send down of the Quran that which is healing and mercy for the believers. And when I am ill, it is He who cures me. Say, It is for those who believe a guidance and cure.',
    sourceAr: 'الإسراء ٨٢ · الشعراء ٨٠ · فصلت ٤٤',
    sourceEn: 'Al-Isra 17:82 · Ash-Shu’ara 26:80 · Fussilat 41:44',
    repeat: 1,
  },
  {
    id: 'sunnah-kalimat',
    section: 'sunnah',
    titleAr: 'الاستعاذة بكلمات الله التامات',
    titleEn: 'Seeking Refuge in Allah’s Perfect Words',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    english: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    sourceAr: 'صحيح مسلم (٢٧٠٨)',
    sourceEn: 'Sahih Muslim (2708)',
    repeat: 3,
  },
  {
    id: 'sunnah-bismillah',
    section: 'sunnah',
    titleAr: 'التحصين ببسم الله الذي لا يضر مع اسمه شيء',
    titleEn: 'Protection with the Name of Allah',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    english:
      'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.',
    sourceAr: 'أبو داود والترمذي (صحيح)',
    sourceEn: 'Abu Dawud & At-Tirmidhi (Sahih)',
    repeat: 3,
  },
  {
    id: 'sunnah-ain',
    section: 'sunnah',
    titleAr: 'تعويذ النفس والأهل والأبناء',
    titleEn: 'Prophetic Shield Against Harm & Envy',
    arabic:
      'أُعِيذُكَ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    english:
      'I seek protection for you in the perfect words of Allah from every devil, harmful creature, and every envious eye.',
    sourceAr: 'صحيح البخاري (٣٣٧١)',
    sourceEn: 'Sahih al-Bukhari (3371)',
    repeat: 1,
    noteAr: 'كان النبي ﷺ يعوّذ به الحسن والحسين رضي الله عنهما.',
    noteEn: 'The Prophet ﷺ used this supplication to protect Al-Hasan and Al-Husayn.',
  },
  {
    id: 'sunnah-rabb-alnas',
    section: 'sunnah',
    titleAr: 'دعاء كشف البأس والشفاء التام',
    titleEn: 'Removing Affliction & Asking Complete Cure',
    arabic:
      'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    english:
      'O Allah, Lord of mankind, remove the affliction and heal, for You are the Healer; there is no cure except Your cure — a cure that leaves no illness behind.',
    sourceAr: 'صحيح البخاري (٥٦٧٥) ومسلم',
    sourceEn: 'Sahih al-Bukhari (5675) & Muslim',
    repeat: 1,
  },
  {
    id: 'sunnah-jibril',
    section: 'sunnah',
    titleAr: 'رقية جبريل عليه السلام للنبي ﷺ',
    titleEn: 'Ruqyah of Jibril upon the Prophet ﷺ',
    arabic:
      'بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ',
    english:
      'In the name of Allah I perform Ruqyah over you, from everything that harms you and from the evil of every soul or envious eye. May Allah heal you; in the name of Allah I perform Ruqyah over you.',
    sourceAr: 'صحيح مسلم (٢١٨٦)',
    sourceEn: 'Sahih Muslim (2186)',
    repeat: 1,
  },
  {
    id: 'sunnah-pain',
    section: 'sunnah',
    titleAr: 'رقية موضع الألم في الجسد',
    titleEn: 'Supplication While Placing Hand on Pain',
    arabic: 'بِسْمِ اللَّهِ (٣ مرات) — أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ',
    english:
      'In the name of Allah (3×) — I seek refuge in Allah and His power from the evil of what I feel and fear.',
    sourceAr: 'صحيح مسلم (٢٢٠٢)',
    sourceEn: 'Sahih Muslim (2202)',
    repeat: 7,
    noteAr: 'ضع يدك على الموضع الذي يؤلمك من جسدك وقل «بسم الله» ثلاثاً، ثم كرر الدعاء سبع مرات.',
    noteEn: 'Place your hand on the area of pain, say Bismillah 3 times, then repeat this dua 7 times.',
  },
  {
    id: 'sunnah-arsh',
    section: 'sunnah',
    titleAr: 'دعاء عيادة المريض (سبع مرات)',
    titleEn: 'Asking the Lord of the Mighty Throne to Heal',
    arabic: 'أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ',
    english: 'I ask Allah the Almighty, Lord of the Mighty Throne, to heal you.',
    sourceAr: 'أبو داود (٣١٠٦) والترمذي',
    sourceEn: 'Abu Dawud (3106) & At-Tirmidhi',
    repeat: 7,
  },
];

export const SITUATIONAL_DUA_CATEGORIES: SituationalDuaCategory[] = [
  {
    id: 'distress',
    titleAr: 'الكرب والهم والحزن',
    titleEn: 'Distress, Anxiety & Grief',
    descAr: 'أدعية تفريج الهموم وطمأنينة القلب عند الضيق والشدة',
    descEn: 'Prophetic supplications to lift sorrow, ease panic, and anchor the heart',
    duas: [
      {
        id: 'd1',
        arabic:
          'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجِلَاءَ حُزْنِي، وَذَهَابَ هَمِّي',
        english:
          'O Allah, I am Your servant, son of Your servant... I ask You by every Name belonging to You to make the Quran the spring of my heart, the light of my chest, the removal of my grief, and the departure of my anxiety.',
        sourceAr: 'مسند أحمد (صحيح)',
        sourceEn: 'Musnad Ahmad (Authentic)',
        repeat: 1,
      },
      {
        id: 'd2',
        arabic:
          'لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
        english:
          'There is no deity except Allah, the Almighty, the Forbearing; there is no deity except Allah, Lord of the Mighty Throne; Lord of the heavens, earth, and Noble Throne.',
        sourceAr: 'صحيح البخاري ومسلم (دعاء الكرب)',
        sourceEn: 'Sahih al-Bukhari & Muslim',
        repeat: 1,
      },
      {
        id: 'd3',
        arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
        english: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
        sourceAr: 'الأنبياء (٨٧) · الترمذي (دعوة ذي النون)',
        sourceEn: 'Al-Anbiya (21:87) · Supplication of Yunus (AS)',
        repeat: 3,
      },
      {
        id: 'd4',
        arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
        english:
          'O Ever-Living, O Sustainer, in Your mercy I seek relief; rectify all my affairs and do not leave me to myself even for the blink of an eye.',
        sourceAr: 'النسائي والحاكم (حسن)',
        sourceEn: 'An-Nasa’i & Al-Hakim (Hasan)',
        repeat: 1,
      },
    ],
  },
  {
    id: 'istikhara',
    titleAr: 'صلاة الاستخارة والقرار',
    titleEn: 'Istikhara & Decisions',
    descAr: 'دعاء الاستخارة كاملاً لتفويض الأمر لله وطلب الخيرة في كل قرار مهم',
    descEn: 'The complete Istikhara supplication when choosing a path or making life decisions',
    duas: [
      {
        id: 'is1',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ (ويسمي حاجته) خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ',
        english:
          'O Allah, I seek Your guidance by Your knowledge and Your strength by Your power, and I ask You of Your great bounty... If You know this matter is good for my religion, livelihood, and final outcome, decree and facilitate it for me and bless me in it; and if it is harmful, turn it away from me and decree good wherever it may be, then make me content with it.',
        sourceAr: 'صحيح البخاري (١١٦٦) — يُقرأ بعد ركعتين من غير الفريضة',
        sourceEn: 'Sahih al-Bukhari (1166) — Recited after 2 voluntary Rak’ahs',
        repeat: 1,
      },
    ],
  },
  {
    id: 'rizq',
    titleAr: 'الرزق وتيسير الدَّين',
    titleEn: 'Provision & Debt Relief',
    descAr: 'أدعية البركة وسعة الرزق الحلال وسداد الديون',
    descEn: 'Supplications for lawful sustenance, Barakah, and freedom from debt',
    duas: [
      {
        id: 'r1',
        arabic: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ',
        english:
          'O Allah, suffice me with what You have made lawful against what You have forbidden, and enrich me by Your bounty from anyone other than You.',
        sourceAr: 'سنن الترمذي (٣٥٦٣)',
        sourceEn: 'At-Tirmidhi (3563)',
        repeat: 3,
      },
      {
        id: 'r2',
        arabic:
          'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ',
        english:
          'O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debts, and being overpowered by people.',
        sourceAr: 'صحيح البخاري (٦٣٦٩)',
        sourceEn: 'Sahih al-Bukhari (6369)',
        repeat: 1,
      },
      {
        id: 'r3',
        arabic: 'رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
        english: 'My Lord, indeed I am, for whatever good You would send down to me, in desperate need.',
        sourceAr: 'سورة القصص (٢٤)',
        sourceEn: 'Surah Al-Qasas (28:24)',
        repeat: 3,
      },
    ],
  },
  {
    id: 'study',
    titleAr: 'العلم والامتحان وتيسير الأمر',
    titleEn: 'Knowledge, Exams & Ease',
    descAr: 'أدعية انشراح الصدر والفهم والثبات وتذليل الصعاب',
    descEn: 'Duas for clarity of mind, beneficial knowledge, and turning difficulty into ease',
    duas: [
      {
        id: 'st1',
        arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
        english: 'O Allah, there is no ease except what You make easy, and You make difficulty easy whenever You will.',
        sourceAr: 'صحيح ابن حبان (٢٤٢٧)',
        sourceEn: 'Sahih Ibn Hibban (2427)',
        repeat: 3,
      },
      {
        id: 'st2',
        arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِنْ لِسَانِي ۝ يَفْقَهُوا قَوْلِي',
        english:
          'My Lord, expand for me my chest, ease for me my task, and untie the knot from my tongue that they may understand my speech.',
        sourceAr: 'سورة طه (٢٥–٢٨)',
        sourceEn: 'Surah Ta-Ha (20:25–28)',
        repeat: 1,
      },
      {
        id: 'st3',
        arabic: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا',
        english: 'O Allah, benefit me with what You have taught me, teach me what benefits me, and increase me in knowledge.',
        sourceAr: 'الترمذي وابن ماجه (صحيح)',
        sourceEn: 'At-Tirmidhi & Ibn Majah (Sahih)',
        repeat: 1,
      },
    ],
  },
  {
    id: 'healing',
    titleAr: 'الشفاء والعافية',
    titleEn: 'Health & Recovery',
    descAr: 'دعاء سؤال الله العفو والعافية والشفاء للمريض',
    descEn: 'Asking Allah for complete well-being in faith, body, and strength',
    duas: [
      {
        id: 'h1',
        arabic:
          'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ',
        english:
          'O Allah, grant me health in my body, grant me health in my hearing, grant me health in my sight; there is no deity except You.',
        sourceAr: 'أبو داود (٥٠٩٠)',
        sourceEn: 'Abu Dawud (5090)',
        repeat: 3,
      },
      {
        id: 'h2',
        arabic: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ',
        english: 'Do not worry; it is a purification, if Allah wills.',
        sourceAr: 'صحيح البخاري (٣٦١٦)',
        sourceEn: 'Sahih al-Bukhari (3616)',
        repeat: 1,
      },
    ],
  },
  {
    id: 'travel',
    titleAr: 'السفر والرحلات',
    titleEn: 'Travel & Safe Journey',
    descAr: 'دعاء الركوب والسفر واستيداع الأهل والمال عند الله',
    descEn: 'Sunnah supplication for starting a journey and safe return',
    duas: [
      {
        id: 'tr1',
        arabic:
          'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ',
        english:
          'Allah is Greatest (3×). Glory to Him who subjected this to us... O Allah, ease this journey for us and shorten its distance; You are the Companion in travel and the Guardian over our family.',
        sourceAr: 'صحيح مسلم (١٣٤٢)',
        sourceEn: 'Sahih Muslim (1342)',
        repeat: 1,
      },
      {
        id: 'tr2',
        arabic: 'أَسْتَوْدِعُكُمُ اللَّهَ الَّذِي لَا تَضِيعُ وَدَائِعُهُ',
        english: 'I entrust you to Allah, whose trusts are never lost.',
        sourceAr: 'أحمد وابن ماجه (صحيح)',
        sourceEn: 'Ahmad & Ibn Majah (Sahih)',
        repeat: 1,
      },
    ],
  },
  {
    id: 'family',
    titleAr: 'الوالدين والأسرة والذرية',
    titleEn: 'Parents & Righteous Family',
    descAr: 'أدعية قرآنية مباركة للوالدين والزوج والذرية الصالحة',
    descEn: 'Quranic prayers for parents’ mercy and harmonious families',
    duas: [
      {
        id: 'f1',
        arabic: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
        english: 'My Lord, have mercy upon them as they brought me up when I was small.',
        sourceAr: 'سورة الإسراء (٢٤)',
        sourceEn: 'Surah Al-Isra (17:24)',
        repeat: 1,
      },
      {
        id: 'f2',
        arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
        english:
          'Our Lord, grant us from among our spouses and offspring comfort to our eyes and make us an example for the righteous.',
        sourceAr: 'سورة الفرقان (٧٤)',
        sourceEn: 'Surah Al-Furqan (25:74)',
        repeat: 1,
      },
    ],
  },
  {
    id: 'repentance',
    titleAr: 'سيد الاستغفار والتوبة',
    titleEn: 'Repentance & Sayyid al-Istighfar',
    descAr: 'أفضل صيغ الاستغفار والتوبة النصوح والرجوع إلى الله',
    descEn: 'The Master Supplication for Forgiveness and turning back to Allah',
    duas: [
      {
        id: 'rp1',
        arabic:
          'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        english:
          'O Allah, You are my Lord; there is no deity except You. You created me and I am Your servant... I acknowledge Your favor upon me and acknowledge my sin, so forgive me, for none forgives sins except You.',
        sourceAr: 'صحيح البخاري (٦٣٠٦) — سيد الاستغفار',
        sourceEn: 'Sahih al-Bukhari (6306) — Master of Istighfar',
        repeat: 1,
      },
    ],
  },
];
