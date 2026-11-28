import { Language } from '@shared/types';

export interface TranslationStrings {
  brandName: string;
  brandLatin: string;
  tagline: string;
  founderLabel: string;
  founderName: string;
  langUrdu: string;
  langArabic: string;
  nav: {
    home: string;
    prayers: string;
    quran: string;
    hadith: string;
    duas: string;
    drood: string;
    namaz: string;
    ramadan: string;
    calendar: string;
    learning: string;
    articles: string;
    about: string;
    contact: string;
    sources: string;
    admin: string;
  };
  common: {
    selectCity: string;
    searchCityPlaceholder: string;
    customCityTitle: string;
    cityNameLabel: string;
    latitudeLabel: string;
    longitudeLabel: string;
    addCityBtn: string;
    pakistanOnlyNotice: string;
    refresh: string;
    retry: string;
    loading: string;
    errorLoadPrayers: string;
    viewDetails: string;
    readMore: string;
    copy: string;
    copied: string;
    bookmark: string;
    bookmarked: string;
    search: string;
    all: string;
    verifiedBadge: string;
    referenceLabel: string;
    close: string;
    save: string;
    cancel: string;
    back: string;
    printSchedule: string;
  };
  home: {
    heroBismillah: string;
    heroWelcome: string;
    hijriDateLabel: string;
    gregorianDateLabel: string;
    currentLocationLabel: string;
    nextPrayerLabel: string;
    currentStatusLabel: string;
    countdownLabel: string;
    fiveFarzTitle: string;
    fullScheduleTitle: string;
    fullScheduleSubtitle: string;
    dailyAyatTitle: string;
    dailyHadithTitle: string;
    dailyMessageTitle: string;
    dailyDuasTitle: string;
    droodSectionTitle: string;
    namazZikrTitle: string;
    ramadanSectionTitle: string;
    learningSectionTitle: string;
    quranSectionTitle: string;
    articlesSectionTitle: string;
    specialWorshipTitle: string;
    openSection: string;
  };
  prayers: {
    pageTitle: string;
    pageSubtitle: string;
    calculationMethodLabel: string;
    calculationMethodValue: string;
    timezoneLabel: string;
    timezoneValue: string;
    madhabLabel: string;
    madhabHanafi: string;
    madhabShafi: string;
    monthlyTimetableTitle: string;
    nightDurationLabel: string;
    lastThirdLabel: string;
    prohibitedNotice: string;
    farzLabel: string;
    naflLabel: string;
    prohibitedLabel: string;
    windowLabel: string;
    settingsTitle: string;
    monthlyBtn: string;
  };
  about: {
    title: string;
    subtitle: string;
    paragraphs: string[];
    founderHeading: string;
    founderRole: string;
    principlesTitle: string;
    principles: string[];
  };
  contact: {
    title: string;
    subtitle: string;
    introText: string;
    nameLabel: string;
    namePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    submitting: string;
    successMessage: string;
    errorEmptyMessage: string;
    errorGeneric: string;
    privacyNote: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    islamicSections: string;
    trustLinks: string;
    copyright: string;
    duaNote: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  ur: {
    brandName: 'نورِ اسلام',
    brandLatin: 'Noor e Islam',
    tagline: 'دینِ اسلام کی تعلیمات، قرآن و سنت کی روشنی میں ایک خوبصورت کوشش',
    founderLabel: 'بانی و منتظم:',
    founderName: 'Anabia',
    langUrdu: 'اردو',
    langArabic: 'العربية',
    nav: {
      home: 'صفحہ اول',
      prayers: 'اوقاتِ نماز',
      quran: 'قرآنِ کریم',
      hadith: 'احادیثِ مبارکہ',
      duas: 'مسنون دعائیں',
      drood: 'درودِ پاک',
      namaz: 'پانچ نمازیں و اذکار',
      ramadan: 'رمضان المبارک',
      calendar: 'اسلامی کیلنڈر',
      learning: 'اسلامی تعلیمات',
      articles: 'اسلامی مضامین',
      about: 'ہمارے بارے میں',
      contact: 'رابطہ کریں',
      sources: 'مستند مصادر و حوالہ جات',
      admin: 'انتظامی پینل',
    },
    common: {
      selectCity: 'شہر منتخب کریں',
      searchCityPlaceholder: 'پاکستان کا شہر یا قصبہ تلاش کریں...',
      customCityTitle: 'پاکستان کا کوئی دیگر مقام شامل کریں',
      cityNameLabel: 'شہر یا قصبے کا نام',
      latitudeLabel: 'عرضِ بلد (Latitude)',
      longitudeLabel: 'طولِ بلد (Longitude)',
      addCityBtn: 'شہر شامل کریں',
      pakistanOnlyNotice: 'یہ نظام صرف پاکستان کے شہروں اور مقامی وقت (PKT) کے لیے مخصوص ہے۔',
      refresh: 'تازہ کریں',
      retry: 'دوبارہ کوشش کریں',
      loading: 'معلومات لوڈ ہو رہی ہیں...',
      errorLoadPrayers: 'اوقاتِ نماز لوڈ کرنے میں دشواری پیش آئی۔ براہِ کرم دوبارہ کوشش کریں۔',
      viewDetails: 'تفصیلات دیکھیں',
      readMore: 'مزید پڑھیں',
      copy: 'کاپی کریں',
      copied: 'کاپی ہو گیا',
      bookmark: 'محفوظ کریں',
      bookmarked: 'محفوظ شدہ',
      search: 'تلاش کریں',
      all: 'تمام',
      verifiedBadge: 'مستند و تصدیق شدہ',
      referenceLabel: 'حوالہ:',
      close: 'بند کریں',
      save: 'محفوظ کریں',
      cancel: 'منسوخ کریں',
      back: 'واپس',
      printSchedule: 'شیڈول پرنٹ کریں',
    },
    home: {
      heroBismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      heroWelcome: 'قرآن و سنت کی مستند روشنی میں یومیہ عبادات، اوقاتِ نماز اور دینی رہنمائی',
      hijriDateLabel: 'ہجری تاریخ',
      gregorianDateLabel: 'عیسوی تاریخ',
      currentLocationLabel: 'منتخب شہر (پاکستان)',
      nextPrayerLabel: 'اگلا وقتِ نماز',
      currentStatusLabel: 'موجودہ عبادت کا وقت',
      countdownLabel: 'باقی وقت',
      fiveFarzTitle: 'پانچ فرض نمازوں کے اوقات',
      fullScheduleTitle: 'مکمل یومیہ ترتیبِ عبادات و اوقاتِ نماز',
      fullScheduleSubtitle: 'تہجد سے عشاء تک تمام فرض، نفل اور ممنوعہ اوقات کی مستند ترتیب',
      dailyAyatTitle: 'آج کی قرآنی آیت',
      dailyHadithTitle: 'آج کی مستند حدیثِ مبارکہ',
      dailyMessageTitle: 'روزانہ اسلامی پیغام',
      dailyDuasTitle: 'مسنون و روزمرہ دعائیں',
      droodSectionTitle: 'درودِ پاک اور صلوٰۃ و سلام',
      namazZikrTitle: 'پانچ نمازیں، مسنون اذکار اور خصوصی عبادات',
      ramadanSectionTitle: 'رمضان المبارک اپڈیٹس و سحر و افطار',
      learningSectionTitle: 'اسلامی تعلیمی مرکز',
      quranSectionTitle: 'قرآنِ کریم — مکمل تلاوت و ترجمہ',
      articlesSectionTitle: 'تازہ اسلامی مضامین و رہنمائی',
      specialWorshipTitle: 'خصوصی مسنون اوراد و آیات',
      openSection: 'صفحہ کھولیں',
    },
    prayers: {
      pageTitle: 'پاکستان کے مستند اوقاتِ نماز اور مکمل یومیہ نظام الاوقات',
      pageSubtitle: 'یونیورسٹی آف اسلامک سائنسز کراچی (۱۸° فجر، ۱۸° عشاء، فقہ حنفی) کے مطابق ہر شہر کے عرض و طولِ بلد پر مبنی حقیقی حساب',
      calculationMethodLabel: 'طریقۂ حساب:',
      calculationMethodValue: 'جامعۃ العلوم الاسلامیہ، کراچی (فجر ۱۸° / عشاء ۱۸°)',
      timezoneLabel: 'معیاری وقت:',
      timezoneValue: 'پاکستان کا معیاری وقت (PKT — UTC+05:00)',
      madhabLabel: 'عصر کا مسلک:',
      madhabHanafi: 'حنفی (معیاری)',
      madhabShafi: 'شافعی / جمہور',
      monthlyTimetableTitle: 'ماہانہ نقشۂ اوقاتِ نماز',
      nightDurationLabel: 'رات کا کل دورانیہ:',
      lastThirdLabel: 'تہجد کا بہترین وقت (رات کا آخری تہائی حصہ):',
      prohibitedNotice: 'طلوعِ آفتاب، عین زوال اور غروبِ آفتاب کے وقت نفل نماز پڑھنا منع ہے۔',
      farzLabel: 'فرض نماز',
      naflLabel: 'نفل / مستحب',
      prohibitedLabel: 'ممنوعہ وقت',
      windowLabel: 'اہم وقت',
      settingsTitle: 'حسابِ اوقات کی ترتیبات',
      monthlyBtn: 'ماہانہ جدول دیکھیں',
    },
    about: {
      title: 'ہمارے بارے میں — نورِ اسلام',
      subtitle: 'قرآن و سنت کی مستند تعلیمات کے فروغ کے لیے ایک مخلصانہ کاوش',
      paragraphs: [
        'نورِ اسلام ایک عاجزانہ اور پُرخلوص کوشش ہے جس کا مقصد دینِ اسلام کی خوبصورت تعلیمات کو عام کرنا اور قرآن و سنت کی روشنی میں مسلمانوں تک مستند دینی معلومات، اسلامی رہنمائی اور علم کے خزانے پہنچانا ہے۔',
        'ہماری خواہش ہے کہ ہر مسلمان اپنی روزمرہ زندگی میں قرآنِ کریم، احادیثِ مبارکہ، نماز، دعاؤں، اذکار اور اسلامی تعلیمات سے مستفید ہو سکے۔',
        'نورِ اسلام صرف ایک ویب سائٹ نہیں بلکہ علم، ہدایت اور نیکی کے پیغام کو عام کرنے کی ایک کوشش ہے۔',
        'ہماری بنیاد مستند اسلامی معلومات، درست حوالہ جات، اخلاص اور دینِ اسلام کی خدمت کے جذبے پر ہے۔',
        'ہم دعاگو ہیں کہ اللہ تعالیٰ اس چھوٹی سی کوشش کو اپنی بارگاہ میں قبول فرمائے اور اسے مسلمانوں کے لیے نفع بخش بنائے۔ آمین۔',
      ],
      founderHeading: 'بانی و منتظم:',
      founderRole: 'بانی و منتظم، نورِ اسلام',
      principlesTitle: 'ہمارے علمی و شرعی اصول',
      principles: [
        'ہر قرآنی آیت کو اصل عربی متن، حرکات اور مستند ترجمے کے ساتھ پیش کرنا۔',
        'کسی بھی حدیث یا دعا کو مستند کتاب، باب اور نمبر کے حوالے کے بغیر شائع نہ کرنا۔',
        'فرض، سنت اور نفل عبادات کے درمیان واضح شرعی فرق بیان کرنا۔',
        'پاکستان کے ہر شہر کے لیے حقیقی جغرافیائی حساب سے اوقاتِ نماز فراہم کرنا۔',
      ],
    },
    contact: {
      title: 'ہم سے رابطہ کریں',
      subtitle: 'دینی رہنمائی، مشورہ یا اسلامی معلومات کے لیے اپنا پیغام ارسال کریں',
      introText:
        'اگر کوئی مسلمان اسلامی رہنمائی، دینی مشورہ، اسلامی معلومات یا کسی بھی دینی ضرورت کے سلسلے میں ہم سے رابطہ کرنا چاہتا ہے تو اپنا پیغام ارسال کر سکتا ہے۔ شکریہ۔',
      nameLabel: 'نام (اختیاری)',
      namePlaceholder: 'اپنا نام تحریر کریں (لازمی نہیں)',
      messageLabel: 'آپ کا پیغام',
      messagePlaceholder: 'اپنا سوال، مشورہ یا پیغام واضح انداز میں تحریر کریں...',
      submitBtn: 'پیغام ارسال کریں',
      submitting: 'پیغام بھیجا جا رہا ہے...',
      successMessage: 'جزاک اللہ خیراً! آپ کا پیغام کامیابی سے موصول ہو گیا ہے۔',
      errorEmptyMessage: 'براہِ کرم ارسال کرنے سے پہلے اپنا پیغام تحریر کریں۔',
      errorGeneric: 'پیغام ارسال کرنے میں خرابی پیش آئی۔ براہِ کرم تھوڑی دیر بعد کوشش کریں۔',
      privacyNote: 'آپ کا پیغام رازداری کے ساتھ محفوظ کیا جاتا ہے۔',
    },
    footer: {
      description: 'دینِ اسلام کی تعلیمات، قرآن و سنت کی روشنی میں ایک خوبصورت کوشش۔ مستند اوقاتِ نماز، قرآنِ کریم، احادیثِ مبارکہ اور روزمرہ اذکار۔',
      quickLinks: 'اہم صفحات',
      islamicSections: 'دینی شعبہ جات',
      trustLinks: 'اعتماد و معلومات',
      copyright: '© نورِ اسلام (Noor e Islam) — جملہ حقوق محفوظ ہیں',
      duaNote: 'اللہ تعالیٰ اس کاوش کو صدقۂ جاریہ بنائے۔ آمین۔',
    },
  },
  ar: {
    brandName: 'نورِ اسلام',
    brandLatin: 'Noor e Islam',
    tagline: 'منصة إسلامية لنشر نور الإسلام وتعاليم القرآن والسنة',
    founderLabel: 'المؤسسة والمديرة التنفيذية:',
    founderName: 'Anabia',
    langUrdu: 'اردو',
    langArabic: 'العربية',
    nav: {
      home: 'الرئيسية',
      prayers: 'مواقيت الصلاة',
      quran: 'القرآن الكريم',
      hadith: 'مكتبة الحديث',
      duas: 'الأدعية المأثورة',
      drood: 'الصلاة على النبي ﷺ',
      namaz: 'الصلوات الخمس والأذكار',
      ramadan: 'رمضان المبارك',
      calendar: 'التقويم الهجري',
      learning: 'مركز التعليم الإسلامي',
      articles: 'المقالات الإسلامية',
      about: 'من نحن',
      contact: 'اتصل بنا',
      sources: 'المصادر والمراجع المعتمدة',
      admin: 'لوحة الإدارة',
    },
    common: {
      selectCity: 'اختر المدينة',
      searchCityPlaceholder: 'ابحث عن مدينة أو بلدة في باكستان...',
      customCityTitle: 'إضافة موقع آخر داخل باكستان',
      cityNameLabel: 'اسم المدينة أو البلدة',
      latitudeLabel: 'خط العرض (Latitude)',
      longitudeLabel: 'خط الطول (Longitude)',
      addCityBtn: 'إضافة المدينة',
      pakistanOnlyNotice: 'هذا النظام مخصص لمدن باكستان والتوقيت المحلي الباكستاني (PKT).',
      refresh: 'تحديث',
      retry: 'إعادة المحاولة',
      loading: 'جاري تحميل البيانات...',
      errorLoadPrayers: 'تعذر تحميل مواقيت الصلاة. يرجى المحاولة مرة أخرى.',
      viewDetails: 'عرض التفاصيل',
      readMore: 'اقرأ المزيد',
      copy: 'نسخ',
      copied: 'تم النسخ',
      bookmark: 'حفظ',
      bookmarked: 'محفوظ',
      search: 'بحث',
      all: 'الكل',
      verifiedBadge: 'موثق ومعتمد',
      referenceLabel: 'المصدر:',
      close: 'إغلاق',
      save: 'حفظ',
      cancel: 'إلغاء',
      back: 'رجوع',
      printSchedule: 'طباعة الجدول',
    },
    home: {
      heroBismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      heroWelcome: 'منصة إسلامية موثوقة للعبادات اليومية ومواقيت الصلاة وتعاليم القرآن والسنة',
      hijriDateLabel: 'التاريخ الهجري',
      gregorianDateLabel: 'التاريخ الميلادي',
      currentLocationLabel: 'المدينة المختارة (باكستان)',
      nextPrayerLabel: 'الصلاة القادمة',
      currentStatusLabel: 'الوقت الحالي',
      countdownLabel: 'الوقت المتبقي',
      fiveFarzTitle: 'مواقيت الصلوات الخمس المفروضة',
      fullScheduleTitle: 'الجدول اليومي الكامل للعبادات والمواقيت',
      fullScheduleSubtitle: 'الترتيب الدقيق من التهجد إلى العشاء مع بيان الفرائض والنوافل وأوقات النهي',
      dailyAyatTitle: 'آية اليوم من القرآن الكريم',
      dailyHadithTitle: 'حديث اليوم الصحيح',
      dailyMessageTitle: 'الرسالة الإسلامية اليومية',
      dailyDuasTitle: 'الأدعية المسنونة اليومية',
      droodSectionTitle: 'الصلاة والسلام على النبي ﷺ',
      namazZikrTitle: 'الصلوات الخمس والأذكار والأوراد المأثورة',
      ramadanSectionTitle: 'تحديثات شهر رمضان المبارك',
      learningSectionTitle: 'مركز التعليم الإسلامي',
      quranSectionTitle: 'القرآن الكريم — تلاوة وتفسير',
      articlesSectionTitle: 'مقالات وإرشادات إسلامية',
      specialWorshipTitle: 'أذكار وآيات مأثورة عظيمة الشأن',
      openSection: 'فتح القسم',
    },
    prayers: {
      pageTitle: 'مواقيت الصلاة الدقيقة في باكستان والجدول اليومي الكامل',
      pageSubtitle: 'حساب فلكي دقيق وفق منهج جامعة العلوم الإسلامية بكراتشي (١٨° للفجر، ١٨° للعشاء، المذهب الحنفي) حسب إحداثيات كل مدينة',
      calculationMethodLabel: 'منهج الحساب:',
      calculationMethodValue: 'جامعة العلوم الإسلامية، كراتشي (الفجر ١٨° / العشاء ١٨°)',
      timezoneLabel: 'المنطقة الزمنية:',
      timezoneValue: 'توقيت باكستان القياسي (PKT — UTC+05:00)',
      madhabLabel: 'مذهب صلاة العصر:',
      madhabHanafi: 'الحنفي (الافتراضي)',
      madhabShafi: 'الجمهور (الشافعي)',
      monthlyTimetableTitle: 'الجدول الشهري لمواقيت الصلاة',
      nightDurationLabel: 'مدة الليل الكاملة:',
      lastThirdLabel: 'بداية الثلث الأخير من الليل (أفضل وقت للتهجد):',
      prohibitedNotice: 'تُنهى صلاة النافلة عند طلوع الشمس، وعند الاستواء (الزوال)، وعند الغروب.',
      farzLabel: 'صلاة مفروضة',
      naflLabel: 'نافلة / مستحب',
      prohibitedLabel: 'وقت نهي',
      windowLabel: 'ميقات مهم',
      settingsTitle: 'إعدادات حساب المواقيت',
      monthlyBtn: 'عرض الجدول الشهري',
    },
    about: {
      title: 'من نحن — نورِ اسلام',
      subtitle: 'مسعى صادق ومتواضع لنشر تعاليم الإسلام الأصيلة على هدي القرآن والسنة',
      paragraphs: [
        'نورِ اسلام هي مبادرة متواضعة ومخلصة تهدف إلى نشر تعاليم الدين الإسلامي الحنيف، وإيصال المعرفة الشرعية الموثوقة والإرشاد الإسلامي وكنوز العلم إلى المسلمين في ضوء القرآن الكريم والسنة النبوية.',
        'نرجو أن يستفيد كل مسلم في حياته اليومية من القرآن الكريم والأحاديث النبوية الشريفة والصلاة والأدعية والأذكار والتعاليم الإسلامية الصحيحة.',
        'إن نورِ اسلام ليست مجرد موقع إلكتروني، بل هي جهد لنشر رسالة العلم والهداية والخير.',
        'تقوم منصتنا على أسس المعلومات الإسلامية الموثقة، والمراجع الدقيقة، والإخلاص، وروح خدمة دين الإسلام.',
        'نسأل الله تعالى أن يتقبل هذا الجهد المتواضع بقبول حسن، وأن يجعله نافعاً للمسلمين. آمين.',
      ],
      founderHeading: 'المؤسسة والمديرة التنفيذية:',
      founderRole: 'المؤسسة والمديرة التنفيذية لمنصة نورِ اسلام',
      principlesTitle: 'منهجنا في التوثيق والأمانة العلمية',
      principles: [
        'عرض الآيات القرآنية بالرسم العثماني الصحيح مع كامل الحركات والترجمة المعتمدة.',
        'عدم نشر أي حديث أو دعاء دون توثيق الكتاب والباب ورقم الحديث.',
        'التمييز الواضح بين الفرائض والسنن والنوافل وأوقات النهي عن الصلاة.',
        'حساب مواقيت الصلاة لكل مدينة باكستانية وفق إحداثياتها الجغرافية الدقيقة.',
      ],
    },
    contact: {
      title: 'اتصل بنا',
      subtitle: 'أرسل رسالتك لطلب إرشاد إسلامي أو استشارة دينية أو معلومات شرعية',
      introText:
        'إذا أراد أي مسلم الحصول على إرشاد إسلامي أو استشارة دينية أو معلومات إسلامية أو المساعدة في أي أمر ديني، فيمكنه إرسال رسالته إلينا. شكرًا لكم.',
      nameLabel: 'الاسم (اختياري)',
      namePlaceholder: 'اكتب اسمك هنا (اختياري)',
      messageLabel: 'رسالتك',
      messagePlaceholder: 'اكتب رسالتك أو استفسارك بوضوح...',
      submitBtn: 'إرسال الرسالة',
      submitting: 'جاري إرسال الرسالة...',
      successMessage: 'جزاكم الله خيراً! تم استلام رسالتكم بنجاح.',
      errorEmptyMessage: 'يرجى كتابة نص الرسالة قبل الإرسال.',
      errorGeneric: 'حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة لاحقاً.',
      privacyNote: 'تُحفظ رسالتكم بسرية تامة داخل لوحة الإدارة.',
    },
    footer: {
      description: 'منصة إسلامية لنشر نور الإسلام وتعاليم القرآن والسنة. مواقيت الصلاة الدقيقة في باكستان، القرآن الكريم، الأحاديث الصحيحة، والأدعية اليومية.',
      quickLinks: 'روابط سريعة',
      islamicSections: 'الأقسام الإسلامية',
      trustLinks: 'التوثيق والمصادر',
      copyright: '© نورِ اسلام (Noor e Islam) — جميع الحقوق محفوظة',
      duaNote: 'اللهم اجعل هذا العمل صدقة جارية نافعة. آمين.',
    },
  },
};
