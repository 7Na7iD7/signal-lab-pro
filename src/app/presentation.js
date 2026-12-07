// سناریوی حدود ۶ دقیقه‌ای؛ هر مرحله: تغییرات store + زیرنویس + مدت پخش خودکار (ثانیه)
export const SCRIPT = [
  { do: [{ tab: 'signals' }, { slice: 'sig', patch: { sampling: false } }], cap: 'سیگنال یعنی تغییر یک کمیت با زمان؛ اینجا آن را می‌سازیم و دستکاری می‌کنیم.', dur: 35 },
  { do: [{ tab: 'signals' }, { slice: 'sig', patch: { sampling: true, Ts: 0.5 } }], cap: 'نمونه‌برداری: با نمونه‌های کم‌تر، سیگنال اصلی گم می‌شود (همپوشانی).', dur: 40 },
  { do: [{ tab: 'conv' }, { slice: 'conv', patch: { preset: 'notes-2', playing: false } }], cap: 'کانولوشن: یکی از سیگنال‌ها را وارونه می‌کنیم و روی دیگری می‌لغزانیم.', dur: 40 },
  { do: [{ tab: 'conv' }, { slice: 'conv', patch: { playing: true, speed: 1 } }], cap: 'سطح زیر حاصل‌ضرب در هر لحظه، یک نقطه از خروجی است.', dur: 45 },
  { do: [{ tab: 'fourier' }, { slice: 'four', patch: { wave: 'square', N: 3 } }], cap: 'سری فوریه: موج مربعی با فقط ۳ هارمونیک.', dur: 35 },
  { do: [{ tab: 'fourier' }, { slice: 'four', patch: { wave: 'square', N: 41 } }], cap: 'با ۴۱ هارمونیک بالا‌زدگی لبه‌ها (گیبس) حدود ۹٪ باقی می‌ماند.', dur: 45 },
  { do: [{ tab: 'epi' }, { slice: 'epi', patch: { shape: 'heart', count: 6 } }], cap: 'چرخ‌های فوریه: با ۶ دایره فقط تقریبی از شکل داریم…', dur: 35 },
  { do: [{ tab: 'epi' }, { slice: 'epi', patch: { shape: 'heart', count: 60 } }], cap: '…و با ۶۰ دایره شکل کامل می‌شود: هر شکل، جمع چرخش‌هاست.', dur: 40 },
  { do: [{ tab: 'ft' }, { slice: 'ft', patch: { mode: 'ft', sig: 'rect', W: 1 } }], cap: 'تبدیل فوریه: سیگنال غیرمتناوب هم طیف دارد؛ پالس کوتاه‌تر یعنی طیف پهن‌تر.', dur: 40 },
  { do: [{ tab: 'ft' }, { slice: 'ft', patch: { mode: 'samp', f: 7, fs: 8 } }], cap: 'نمونه‌برداری زیر نرخ نایکوئیست: سیگنال ۷ هرتز با fs=8 مثل ۱ هرتز دیده می‌شود.', dur: 45 },
  { do: [{ tab: 'ft' }, { slice: 'ft', patch: { mode: 'am', fc: 20, fm: 2, mu: 0.8 } }], cap: 'مدولاسیون AM: طیف پیام به دو طرف حامل منتقل می‌شود.', dur: 40 },
  { do: [{ tab: 'pz' }], cap: 'قطب و صفر: قطب‌ها را بکش و ببین پاسخ فرکانسی و پله چطور عوض می‌شود.', dur: 50 },
  { do: [{ tab: 'code' }], cap: 'همه‌ی این‌ها با کد Python واقعی هم قابل بازتولید است.', dur: 30 }
]
