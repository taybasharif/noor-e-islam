import { PakistanCity } from './types.js';

export const PAKISTAN_BOUNDS = {
  minLat: 23.5,
  maxLat: 37.2,
  minLng: 60.8,
  maxLng: 77.8,
};

export function isWithinPakistanBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= PAKISTAN_BOUNDS.minLat &&
    lat <= PAKISTAN_BOUNDS.maxLat &&
    lng >= PAKISTAN_BOUNDS.minLng &&
    lng <= PAKISTAN_BOUNDS.maxLng
  );
}

export const PAKISTAN_CITIES: PakistanCity[] = [
  { id: 'vehari', slug: 'vehari', nameUr: 'وہاڑی', nameAr: 'وهاري', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.0452, longitude: 72.3489 },
  { id: 'lahore', slug: 'lahore', nameUr: 'لاہور', nameAr: 'لاهور', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.5204, longitude: 74.3587 },
  { id: 'karachi', slug: 'karachi', nameUr: 'کراچی', nameAr: 'كراتشي', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 24.8607, longitude: 67.0011 },
  { id: 'islamabad', slug: 'islamabad', nameUr: 'اسلام آباد', nameAr: 'إسلام آباد', provinceUr: 'وفاقی دارالحکومت', provinceAr: 'العاصمة الاتحادية', latitude: 33.6844, longitude: 73.0479 },
  { id: 'rawalpindi', slug: 'rawalpindi', nameUr: 'راولپنڈی', nameAr: 'راولبندي', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 33.5651, longitude: 73.0169 },
  { id: 'multan', slug: 'multan', nameUr: 'ملتان', nameAr: 'ملتان', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.1575, longitude: 71.5249 },
  { id: 'faisalabad', slug: 'faisalabad', nameUr: 'فیصل آباد', nameAr: 'فيصل آباد', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.4504, longitude: 73.1350 },
  { id: 'sialkot', slug: 'sialkot', nameUr: 'سیالکوٹ', nameAr: 'سيالكوت', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.4945, longitude: 74.5229 },
  { id: 'peshawar', slug: 'peshawar', nameUr: 'پشاور', nameAr: 'بيشاور', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 34.0151, longitude: 71.5249 },
  { id: 'quetta', slug: 'quetta', nameUr: 'کوئٹہ', nameAr: 'كويتا', provinceUr: 'بلوچستان', provinceAr: 'بلوشستان', latitude: 30.1798, longitude: 66.9750 },
  { id: 'bahawalpur', slug: 'bahawalpur', nameUr: 'بہاولپور', nameAr: 'بهاولبور', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.3544, longitude: 71.6911 },
  { id: 'sargodha', slug: 'sargodha', nameUr: 'سرگودھا', nameAr: 'سرغودها', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.0740, longitude: 72.6861 },
  { id: 'dg-khan', slug: 'dg-khan', nameUr: 'ڈیرہ غازی خان', nameAr: 'ديرة غازي خان', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.0489, longitude: 70.6455 },
  { id: 'chishtian', slug: 'chishtian', nameUr: 'چشتیاں', nameAr: 'تشتيان', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.7971, longitude: 72.8577 },
  { id: 'burewala', slug: 'burewala', nameUr: 'بورے والا', nameAr: 'بوريوالا', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.1667, longitude: 72.6500 },
  { id: 'mailsi', slug: 'mailsi', nameUr: 'میلسی', nameAr: 'ميلسي', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.8003, longitude: 72.1758 },
  { id: 'khanewal', slug: 'khanewal', nameUr: 'خانیوال', nameAr: 'خانيوال', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.3017, longitude: 71.9321 },
  { id: 'lodhran', slug: 'lodhran', nameUr: 'لودھراں', nameAr: 'لودهران', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.5339, longitude: 71.6324 },
  { id: 'jhang', slug: 'jhang', nameUr: 'جھنگ', nameAr: 'جهنغ', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.2781, longitude: 72.3317 },
  { id: 'gujranwala', slug: 'gujranwala', nameUr: 'گوجرانوالہ', nameAr: 'غوجرانوالا', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.1877, longitude: 74.1945 },
  { id: 'gujrat', slug: 'gujrat', nameUr: 'گجرات', nameAr: 'غجرات', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.5731, longitude: 74.1005 },
  { id: 'sahiwal', slug: 'sahiwal', nameUr: 'ساہیوال', nameAr: 'ساهيوال', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.6682, longitude: 73.1114 },
  { id: 'okara', slug: 'okara', nameUr: 'اوکاڑہ', nameAr: 'أوكارا', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.8090, longitude: 73.4508 },
  { id: 'rahim-yar-khan', slug: 'rahim-yar-khan', nameUr: 'رحیم یار خان', nameAr: 'رحيم يار خان', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 28.4212, longitude: 70.2989 },
  { id: 'di-khan', slug: 'di-khan', nameUr: 'ڈیرہ اسماعیل خان', nameAr: 'ديرة إسماعيل خان', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 31.8626, longitude: 70.9019 },
  { id: 'abbottabad', slug: 'abbottabad', nameUr: 'ایبٹ آباد', nameAr: 'أبوت آباد', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 34.1688, longitude: 73.2215 },
  { id: 'murree', slug: 'murree', nameUr: 'مری', nameAr: 'موري', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 33.9070, longitude: 73.3943 },
  { id: 'hyderabad', slug: 'hyderabad', nameUr: 'حیدرآباد', nameAr: 'حيدر آباد', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 25.3960, longitude: 68.3578 },
  { id: 'sukkur', slug: 'sukkur', nameUr: 'سکھر', nameAr: 'سكهر', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 27.7052, longitude: 68.8574 },
  { id: 'larkana', slug: 'larkana', nameUr: 'لاڑکانہ', nameAr: 'لاركانا', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 27.5570, longitude: 68.2028 },
  { id: 'mardan', slug: 'mardan', nameUr: 'مردان', nameAr: 'مردان', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 34.1986, longitude: 72.0404 },
  { id: 'mingora', slug: 'mingora', nameUr: 'مینگورہ (سوات)', nameAr: 'مينغورا (سوات)', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 34.7717, longitude: 72.3602 },
  { id: 'kohat', slug: 'kohat', nameUr: 'کوہاٹ', nameAr: 'كوهات', provinceUr: 'خیبر پختونخوا', provinceAr: 'خيبر بختونخوا', latitude: 33.5889, longitude: 71.4429 },
  { id: 'bahawalnagar', slug: 'bahawalnagar', nameUr: 'بہاولنگر', nameAr: 'بهاولنغر', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.9987, longitude: 73.2536 },
  { id: 'pakpattan', slug: 'pakpattan', nameUr: 'پاکپتن', nameAr: 'باكبتن', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.3431, longitude: 73.3894 },
  { id: 'kasur', slug: 'kasur', nameUr: 'قصور', nameAr: 'قصور', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.1179, longitude: 74.4408 },
  { id: 'sheikhupura', slug: 'sheikhupura', nameUr: 'شیخوپورہ', nameAr: 'شيخوبورا', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.7167, longitude: 73.9850 },
  { id: 'jhelum', slug: 'jhelum', nameUr: 'جہلم', nameAr: 'جهيلم', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.9425, longitude: 73.7257 },
  { id: 'chakwal', slug: 'chakwal', nameUr: 'چکوال', nameAr: 'تشاكوال', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.9328, longitude: 72.8630 },
  { id: 'attock', slug: 'attock', nameUr: 'اٹک', nameAr: 'أتوك', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 33.7660, longitude: 72.3609 },
  { id: 'mianwali', slug: 'mianwali', nameUr: 'میانوالی', nameAr: 'ميانوالي', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 32.5839, longitude: 71.5370 },
  { id: 'layyah', slug: 'layyah', nameUr: 'لیہ', nameAr: 'ليه', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.9613, longitude: 70.9390 },
  { id: 'muzaffargarh', slug: 'muzaffargarh', nameUr: 'مظفرگڑھ', nameAr: 'مظفرغره', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.0703, longitude: 71.1933 },
  { id: 'hasilpur', slug: 'hasilpur', nameUr: 'حاصل پور', nameAr: 'حاصل بور', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 29.6922, longitude: 72.5457 },
  { id: 'toba-tek-singh', slug: 'toba-tek-singh', nameUr: 'ٹوبہ ٹیک سنگھ', nameAr: 'طوبا تيك سينغ', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 30.9709, longitude: 72.4826 },
  { id: 'chiniot', slug: 'chiniot', nameUr: 'چنیوٹ', nameAr: 'تشينيوت', provinceUr: 'پنجاب', provinceAr: 'البنجاب', latitude: 31.7200, longitude: 72.9789 },
  { id: 'gilgit', slug: 'gilgit', nameUr: 'گلگت', nameAr: 'غلغت', provinceUr: 'گلگت بلتستان', provinceAr: 'غلغت بلتستان', latitude: 35.9208, longitude: 74.3080 },
  { id: 'skardu', slug: 'skardu', nameUr: 'سکردو', nameAr: 'سكاردو', provinceUr: 'گلگت بلتستان', provinceAr: 'غلغت بلتستان', latitude: 35.2971, longitude: 75.6333 },
  { id: 'muzaffarabad', slug: 'muzaffarabad', nameUr: 'مظفرآباد', nameAr: 'مظفر آباد', provinceUr: 'آزاد کشمیر', provinceAr: 'آزاد كشمير', latitude: 34.3700, longitude: 73.4711 },
  { id: 'mirpur-ajk', slug: 'mirpur-ajk', nameUr: 'میرپور', nameAr: 'ميربور', provinceUr: 'آزاد کشمیر', provinceAr: 'آزاد كشمير', latitude: 33.1480, longitude: 73.7518 },
  { id: 'gwadar', slug: 'gwadar', nameUr: 'گوادر', nameAr: 'غوادر', provinceUr: 'بلوچستان', provinceAr: 'بلوشستان', latitude: 25.1216, longitude: 62.3254 },
  { id: 'khuzdar', slug: 'khuzdar', nameUr: 'خضدار', nameAr: 'خضدار', provinceUr: 'بلوچستان', provinceAr: 'بلوشستان', latitude: 27.8119, longitude: 66.6109 },
  { id: 'nawabshah', slug: 'nawabshah', nameUr: 'نوابشاہ (شہید بینظیرآباد)', nameAr: 'نوابشاه', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 26.2442, longitude: 68.4100 },
  { id: 'mirpur-khas', slug: 'mirpur-khas', nameUr: 'میرپورخاص', nameAr: 'ميربور خاص', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 25.5276, longitude: 69.0159 },
  { id: 'jacobabad', slug: 'jacobabad', nameUr: 'جیکب آباد', nameAr: 'جيكب آباد', provinceUr: 'سندھ', provinceAr: 'السند', latitude: 28.2819, longitude: 68.4376 }
];
