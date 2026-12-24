---
title: "Strata: ریکستینگ زمان‌همدوس و محافظه‌کارانه در WebGPU"
date: 2026-12-24
tags: [rendering, webgpu, graphics, shaders, benchmark, technical-artist]
description: "نمایشگر تعاملی حجمی در WebGPU با ریکستر زمان‌همدوس ۱۶ بایتی، مسیر‌یاب حجمی سینمایی و بنچمارک صادقانهٔ سه روش کاربردی روی کارت گرافیک معمولی."
meta: "WebGPU · 2026"
lang: "fa"
dir: "rtl"
translation: "strata"
image: "/assets/img/blog/strata/cover.jpg"
---

<div class="strata-demo" data-pagefind-ignore="all">
  <video
    controls
    playsinline
    preload="metadata"
    width="1280"
    height="720"
    poster="/assets/img/blog/strata/cover.jpg"
    aria-label="ویدئوی ۳۰ ثانیه‌ای از دموی زندهٔ Strata در WebGPU شامل اسکن پا، Reuse Lens، بلوک موتور، بونسای، جایروید، تنظیمات زنده و بنچمارک"
  >
    <source src="/assets/video/blog/strata-demo.mp4" type="video/mp4" />
  </video>
  <div class="strata-demo-bar">
    <span>دموی زندهٔ WebGPU (نیازمند مرورگر با پشتیبانی WebGPU)</span>
    <a class="strata-demo-cta" href="https://strata.omid-saadat.com/" target="_blank" rel="noopener noreferrer">باز کردن <bdi dir="ltr">strata.omid-saadat.com</bdi> <span aria-hidden="true">&larr;</span></a>
  </div>
</div>

## ایده:

وقتی اسلایدر چگالی یه اسکن CT یا یه حجم CAD رو تکون می‌دی تا لایه‌ها رو کنار بزنی، سطح جسم توی هر فریم عوض می‌شه. Marching Cubes سنتی مجبوره هر فریم میلیون‌ها مثلث جدید بسازه؛ این کار صدها مگابایت حافظهٔ گرافیکی می‌خوره و روی گرافیک‌های یکپارچه سریع زیر ۶۰ فریم می‌افته. ریکستینگ مستقیم از ساخت مش خلاص می‌شه، اما وقتی آستانه رو پایین می‌آری و یه لایهٔ بیرونی جدید جلوی سطح قبلی ظاهر می‌شه، یه کش عمق ساده جا می‌مونه و سطح نزدیک‌تر رو نمی‌بینه.

**Strata** رو ساختم تا ببینم آیا می‌شه با یه کش ثابت و کوچیک به ازای هر پیکسل، لایه‌برداری زنده رو سریع‌تر کرد بدون اینکه حتی یه فریم خطای سطح کهنه (stale hit) رخ بده، و نتیجه رو توی یه نمایشگر زندهٔ WebGPU روی [strata.omid-saadat.com](https://strata.omid-saadat.com/) قابل تست گذاشتم.

## دو موتور روی یک شبکهٔ `4³` مشترک:

توی Strata سه تا اسکن واقعی CT (پای انسان، بلوک موتور، درخت بونسای) و یه جایروید `256³` تولیدشده قرار داره. زیر کار، دو تا موتور WebGPU جدا از هم دقیقاً از همین حجم خام و یه شبکهٔ `4 × 4 × 4` مشترک (min/max brick grid) استفاده می‌کنن:

![بلوک موتور و درخت بونسای رندرشده با حالت سینمایی مسیر‌یاب حجمی در Strata](/assets/img/blog/strata/cinematic-specimens.jpg)
_بلوک موتور و درخت بونسای در حالت Cinematic با ۹۶ نمونه بر پیکسل که ترکیب هم‌زمان چند لایهٔ نیمه‌شفاف رو نشون می‌ده._

- **Cinematic** حالت نمایشی پیش‌فرضه: یه مسیر‌یاب حجمی پیشرونده (progressive volumetric path tracer) با Woodcock delta tracking روی همون شبکهٔ `4³`، سایه‌های نرم و پراکندگی چندلایه. وقتی دوربین ثابت بمونه تا `96 spp` تصویر رو تمیز می‌کنه و بعد دیگه کاری به GPU نمی‌فرسته؛ با چرخوندن یا لایه‌برداری هم دوباره از نو شروع می‌کنه. چون این موتور چند لایه رو با هم رندر می‌کنه، توی رابط کاربری با برچسب `Path tracer` مشخص شده و بیرون از بنچمارک تک‌سطحی قرار می‌گیره.
- **Strata** موتور اصلی ریکستینگ زمان‌همدوس و محافظه‌کارانه هست. یه تک‌سطح تیز رو در آستانهٔ فعلی با حل دقیق معادلهٔ درجه سهٔ trilinear رندر می‌کنه؛ وقتی دوربین ثابته از کش `16 B/px` هر پیکسل کمک می‌گیره و موقع چرخوندن دوربین کش رو تمیز دور می‌زنه.

![نمای سینمایی اسکن پا همراه با پنل زندهٔ Visual Controls برای تنظیم لایه‌های پوست، بافت و اسکلت](/assets/img/blog/strata/visual-controls.jpg)
_پنل Visual Controls اجازه می‌ده بازهٔ چگالی، رنگ، نورپردازی و پس‌زمینهٔ هر لایه رو زنده عوض کنین، یا با دکمهٔ Neutral رنگ‌ها رو ببندین و بستر خام اسکنر رو ببینین._

توی دموی زنده با باز کردن **Controls** می‌تونین رنگ، بازهٔ هر لایه، نور استودیو و پراکندگی رو زنده دست‌کاری کنین. دکمهٔ **Neutral** هم رنگ‌های نمایشی رو برمی‌داره و چگالی خام رو خاکستری نشون می‌ده.

## داخل کش ۱۶ بایتی و جلوگیری از خطای سطح کهنه:

جهت سخت برای هر کش زمان‌همدوس، **لایه‌برداری به بیرون** (کم کردن آستانه) هست. وقتی آستانه بالا می‌ره سطح عقب می‌ره و ادامه دادن از سلول قبلی ساده است. اما وقتی آستانه پایین می‌آد، ممکنه یه لایهٔ پوست، بدنه یا برگ جدید دقیقاً *جلوی* استخوان یا هستهٔ فریم قبلی ظاهر بشه.

برای اینکه هیچ پیکسل اشتباهی جا نمونه، Strata یه رکورد دوطبقه در `16 B/px` (`vec4<u32>` معادل `14.06 MiB` ثابت در `1280×720`) به همراه کران بالای محافظه‌کارانهٔ مسیر قبلی روی شبکهٔ `4³` نگه می‌داره. توی فریم بعد هر پیکسل چک می‌کنه آیا هیچ بلوکی جلوی عمق قبلی می‌تونه آستانهٔ جدید رو قطع کنه یا نه:

![نمای Reuse Lens روی اسکن پا در حالت Strata: پیکسل‌های سبز بازاستفاده‌شده، کهربایی ادامه از نقطهٔ امن و مرجانی ریکست تازه با کش ۱۴٫۱ مگابایت](/assets/img/blog/strata/reuse-lens.jpg)
_Reuse Lens حین لایه‌برداری روی اسکن پا: سبز یعنی حل محلی در همون سلول قبلی، کهربایی یعنی ادامه از نقطهٔ امن پیشوندی، و مرجانی یعنی ردیابی تازه جایی که سطح جلویی جدید ظاهر شده._

توی دموی زنده اگه حالت **Strata** رو انتخاب کنین و **Reuse Lens** رو روشن کنین، دقیقاً همین تصمیم رو روی هر پیکسل می‌بینین:
- **سبز (Reused):** سطح توی همون سلول قبلی مونده و هیچ بلوک جلویی نمی‌تونه آستانهٔ جدید رو قطع کنه.
- **کهربایی (Resumed):** پرتو فضای خالی جلو رو با اطمینان رد می‌کنه و از یه نقطهٔ امن ادامه می‌ده.
- **مرجانی (Traced):** بلوک نزدیک‌تری با آستانهٔ جدید فعال شده، پس پیکسل از ورودی حجم دوباره ردیابی می‌شه.

توی بررسی دقیق `3,847` فریم روی هر کارت گرافیک (هر چهار مدل، چهار سناریو، هر کدوم ۲۴۰ فریم به‌علاوهٔ ۷ فریم تله برای آزمایش سطوح جلویی ناگهانی)، Strata در مقایسه با ریکست مستقل سرد **۰ خطای سطح جلو یا عقب**، **۰ خطای دسته‌بندی** و **۰٫۰ حداکثر خطای عمق واکسل** داشت.

## بنچمارک صادقانه روی Radeon RDNA-2:

به‌جای شلوغ کردن نمودارها با پنج شش روش مختلف، توی بنچمارک نهایی فقط **۳ رقیب کاربردی** برای رندر تک‌سطحی رو روی گرافیک یکپارچهٔ معمولی **AMD Radeon RDNA-2** (در Windows Chromium WebGPU، رزولوشن `1280×720`، تایم‌استمپ سخت‌افزاری `10 ns`، صدک ۹۵ زمان پاس GPU روی ۳ تکرار × ۲۴۰ فریم) مقایسه کردم: **Strata**، **Direct (Warm)** (ریکست سلسله‌مراتبی با کش عمق `4 B/px`) و **Marching Cubes** (فشرده‌سازی بلوک و استخراج مثلث روی GPU، با کش کردن مش در چرخش دوربین روی لایهٔ ثابت).

<img class="strata-wide" src="/assets/img/blog/strata/benchmark-radeon-gpu.svg" alt="نمودار زمان GPU صدک ۹۵ روی AMD Radeon RDNA-2 در رزولوشن 1280x720 برای سه روش Strata، Direct (Warm) و Marching Cubes در چهار سناریو" width="960" height="680" />

_زمان پاس GPU صدک ۹۵ روی AMD Radeon RDNA-2 در `1280×720` (عدد کمتر بهتره). خط‌چین زرد مرز بودجهٔ `16.7 ms` معادل ۶۰ فریم بر ثانیه رو نشون می‌ده._

عددهای دقیق `p95` روی Radeon RDNA-2 (بر حسب میلی‌ثانیه):

<table style="font-variant-numeric: tabular-nums;">
  <thead>
    <tr>
      <th>مدل</th>
      <th>سناریو</th>
      <th><bdi dir="ltr">Strata</bdi></th>
      <th><bdi dir="ltr">Direct (Warm)</bdi></th>
      <th><bdi dir="ltr">Marching Cubes</bdi></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>اسکن پا (<bdi dir="ltr">Foot CT</bdi>)</td>
      <td>لایه‌برداری به بیرون</td>
      <td><strong><bdi dir="ltr">2.81 ms</bdi></strong></td>
      <td><bdi dir="ltr">4.20 ms</bdi></td>
      <td><bdi dir="ltr">21.27 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>لایه‌برداری به داخل</td>
      <td><strong><bdi dir="ltr">1.90 ms</bdi></strong></td>
      <td><bdi dir="ltr">2.12 ms</bdi></td>
      <td><bdi dir="ltr">20.88 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>پرش بین لایه‌ها</td>
      <td><strong><bdi dir="ltr">3.20 ms</bdi></strong></td>
      <td><bdi dir="ltr">3.97 ms</bdi></td>
      <td><bdi dir="ltr">21.50 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>چرخش دوربین (لایهٔ ثابت)</td>
      <td><bdi dir="ltr">5.84 ms</bdi></td>
      <td><bdi dir="ltr">5.28 ms</bdi></td>
      <td><strong><bdi dir="ltr">4.30 ms</bdi></strong></td>
    </tr>
    <tr>
      <td>جایروید (<bdi dir="ltr">Gyroid</bdi>)</td>
      <td>لایه‌برداری به بیرون</td>
      <td><strong><bdi dir="ltr">3.15 ms</bdi></strong></td>
      <td><bdi dir="ltr">4.37 ms</bdi></td>
      <td><bdi dir="ltr">19.46 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>لایه‌برداری به داخل</td>
      <td><strong><bdi dir="ltr">2.14 ms</bdi></strong></td>
      <td><bdi dir="ltr">2.36 ms</bdi></td>
      <td><bdi dir="ltr">19.36 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>پرش بین لایه‌ها</td>
      <td><strong><bdi dir="ltr">3.97 ms</bdi></strong></td>
      <td><bdi dir="ltr">5.06 ms</bdi></td>
      <td><bdi dir="ltr">20.21 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>چرخش دوربین (لایهٔ ثابت)</td>
      <td><bdi dir="ltr">4.71 ms</bdi></td>
      <td><strong><bdi dir="ltr">4.66 ms</bdi></strong></td>
      <td><bdi dir="ltr">6.58 ms</bdi></td>
    </tr>
    <tr>
      <td>بونسای (<bdi dir="ltr">Bonsai CT</bdi>)</td>
      <td>لایه‌برداری به بیرون</td>
      <td><strong><bdi dir="ltr">3.34 ms</bdi></strong></td>
      <td><bdi dir="ltr">4.45 ms</bdi></td>
      <td><bdi dir="ltr">12.06 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>لایه‌برداری به داخل</td>
      <td><bdi dir="ltr">2.43 ms</bdi></td>
      <td><strong><bdi dir="ltr">2.41 ms</bdi></strong></td>
      <td><bdi dir="ltr">11.69 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>پرش بین لایه‌ها</td>
      <td><strong><bdi dir="ltr">3.36 ms</bdi></strong></td>
      <td><bdi dir="ltr">4.26 ms</bdi></td>
      <td><bdi dir="ltr">6.40 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>چرخش دوربین (لایهٔ ثابت)</td>
      <td><bdi dir="ltr">3.55 ms</bdi></td>
      <td><bdi dir="ltr">3.59 ms</bdi></td>
      <td><strong><bdi dir="ltr">2.49 ms</bdi></strong></td>
    </tr>
    <tr>
      <td>بلوک موتور (<bdi dir="ltr">Engine CT</bdi>)</td>
      <td>لایه‌برداری به بیرون</td>
      <td><strong><bdi dir="ltr">2.47 ms</bdi></strong></td>
      <td><bdi dir="ltr">3.07 ms</bdi></td>
      <td><bdi dir="ltr">7.61 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>لایه‌برداری به داخل</td>
      <td><bdi dir="ltr">1.86 ms</bdi></td>
      <td><strong><bdi dir="ltr">1.82 ms</bdi></strong></td>
      <td><bdi dir="ltr">6.08 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>پرش بین لایه‌ها</td>
      <td><strong><bdi dir="ltr">2.19 ms</bdi></strong></td>
      <td><bdi dir="ltr">2.93 ms</bdi></td>
      <td><bdi dir="ltr">5.67 ms</bdi></td>
    </tr>
    <tr>
      <td></td>
      <td>چرخش دوربین (لایهٔ ثابت)</td>
      <td><bdi dir="ltr">3.06 ms</bdi></td>
      <td><bdi dir="ltr">3.08 ms</bdi></td>
      <td><strong><bdi dir="ltr">2.83 ms</bdi></strong></td>
    </tr>
  </tbody>
</table>

توی تغییر لایه‌ها، Strata حین لایه‌برداری **۳٫۱ تا ۱۱ برابر سریع‌تر** از Marching Cubes اجرا می‌شه (و در پرش بین لایه‌ها ۱٫۹ تا ۶٫۷ برابر سریع‌تر). Marching Cubes روی Foot (`20.88` تا `21.50 ms`) و Gyroid (`19.36` تا `20.21 ms`) از بودجهٔ `16.7 ms` (۶۰ فریم) رد می‌شه، ولی Strata بین `1.86` تا `3.97 ms` می‌مونه. در مقایسه با Direct (Warm) هم Strata حین لایه‌برداری به بیرون **۲۰ تا ۳۳ درصد** (`0.60` تا `1.39 ms`) و در پرش بین لایه‌ها **۱۹ تا ۲۵ درصد** زمان GPU کمتری مصرف می‌کنه.

<img class="strata-wide" src="/assets/img/blog/strata/benchmark-memory.svg" alt="مقایسهٔ حافظهٔ کاری در رزولوشن 1280x720 بین Strata ثابت ۱۴٫۱ مگابایت، Direct Warm ثابت ۳٫۵ مگابایت و مش اوج Marching Cubes بین ۷۹ تا ۲۵۳ مگابایت" width="960" height="320" />

_حافظهٔ کاری در `1280×720` (بدون بافرهای مشترک حجم و شبکهٔ `4³`). حافظهٔ Strata روی `14.06 MiB` ثابت می‌مونه که ۵٫۶ تا ۱۸ برابر کمتر از مش‌های اوج Marching Cubes هست._

## کجا رقیب‌ها جلو می‌افتن یا مساوی می‌شن:

ریکستینگ زمان‌همدوس همه‌جا برنده نیست و توی پنل **Benchmark** خود برنامه هم این محدودیت‌ها شفاف نوشته شده:

![شبکهٔ جایروید هوافضا با ابعاد ۲۵۶ در ۲۵۶ در ۲۵۶ رندرشده با ۹۶ نمونه بر پیکسل](/assets/img/blog/strata/gyroid-lattice.jpg)
_جایروید هوافضا (`256³` تولیدشده): تنها مدلی که آن‌قدر متراکمه که ریکسترها حتی در چرخش دوربین روی لایهٔ ثابت از Marching Cubes کش‌شده جلو می‌زنن._

- **چرخش دوربین روی لایهٔ ثابت:** وقتی آستانه ثابت بمونه، Marching Cubes مش قبلیش رو نگه می‌داره و فقط رسترش می‌کنه. روی Radeon RDNA-2 توی ۳ تا از ۴ مدل (Foot، Bonsai و Engine) همون Marching Cubes کش‌شده برنده‌ست (`4.30` در برابر `5.84 ms` روی Foot، `2.49` در برابر `3.55 ms` روی Bonsai، `2.83` در برابر `3.06 ms` روی Engine). فقط روی شبکهٔ متراکم Gyroid ریکسترها جلوتر می‌مونن (`4.66` تا `4.71 ms` در برابر `6.58 ms`).
- **حرکت به داخل روی Engine و Bonsai:** چون Direct (Warm) وقتی آستانه یکنواخت بالا می‌ره می‌تونه مستقیم از سلول برخورد قبلی ادامه بده، روی Bonsai (`2.41` در برابر `2.43 ms`) و Engine (`1.82` در برابر `1.86 ms`) عملاً مساوی می‌شه، هرچند Strata روی Foot و Gyroid هنوز `0.22 ms` جلوتره.
- **حافظه در برابر Direct (Warm):** کش Direct (Warm) فقط `4 B/px` (`3.52 MiB` در 720p) جا می‌گیره، در مقابل `16 B/px` (`14.06 MiB`) در Strata.
- **کراس‌چک روی NVIDIA Tesla T4:** همین بنچمارک قفل‌شده رو روی Tesla T4 در لینوکس (۵ تکرار × ۳ زاویه دوربین × ۲۴۰ فریم) هم اجرا کردم. Strata دوباره با ۰ خطای سطح در `3,847` فریم، توی هر `36/36` تغییر لایه از Marching Cubes جلو زد (۲٫۴۹ تا ۳۶٫۴۲ برابر سریع‌تر) و در لایه‌برداری به بیرون ۲۲٫۶ تا ۴۵٫۶ درصد سریع‌تر از ریکستینگ مستقیم بود. اما فرضیهٔ کلی اولیه (جلو زدن حداقل ۲۰ درصد و ۱ میلی‌ثانیه از همهٔ نسخه‌های Direct در همهٔ جهت‌ها) روی T4 **رد شد**: روی این کارت کل ریکستینگ `256³` زیر ۲ میلی‌ثانیه تموم می‌شه، حرکت به داخل با Direct (Warm) مساوی درمی‌آد و Marching Cubes کش‌شده توی `9/12` چرخش لایهٔ ثابت می‌بره.

## دموی زنده و منابع اسکن‌ها:

می‌تونین هر چهار حجم رو مستقیم توی مرورگر بچرخونین، **Reuse Lens** رو روشن کنین، **Visual Controls** رو دست‌کاری کنین و نمودارهای **Benchmark** رو در [strata.omid-saadat.com](https://strata.omid-saadat.com/) ببینین. رندر تعاملی به WebGPU نیاز داره؛ روی مرورگرهایی که WebGPU ندارن، صفحه پیش‌نمایش ثابت و نمودارهای بنچمارک رو نشون می‌ده.

پروژهٔ Strata فعلاً خصوصی می‌مونه و سورسش عمومی نیست.

سه اسکن CT از مجموعهٔ [Open SciVis datasets](https://github.com/InsightSoftwareConsortium/OMEZarrOpenSciVisDatasets) (در اصل منتشرشده در `volvis.org`) گرفته شدن و به‌صورت فایل‌های فشردهٔ `10.41 MiB` (`40 MiB` بازشده) استریم می‌شن:

- **اسکن پای انسان** (`256 × 256 × 256`): Philips Research, Hamburg, rotational C-arm X-ray
- **بلوک موتور** (`256 × 256 × 128`): General Electric
- **درخت بونسای** (`256 × 256 × 256`): S. Roettger, VIS, University of Stuttgart
- **جایروید هوافضا** (`256³` uint16): تولیدشده به‌صورت محلی داخل نمایشگر
