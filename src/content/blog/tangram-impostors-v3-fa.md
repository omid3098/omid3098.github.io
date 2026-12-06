---
title: "Tangram 6+1 نسخهٔ ۳: برش تطبیقی ایمپاستر با ۳ تا ۶ مثلث"
date: 2026-12-06
tags: [rendering, shaders, impostors, webgl, graphics, technical-artist]
description: "دموی تعاملی WebGL2، جدول ۲۰ بایتی و بنچمارک GPU برای Tangram 6+1 نسخهٔ ۳ با برش‌های تطبیقی ۳ تا ۶ مثلثی و بدون نوارهای افقی."
meta: "WebGL2 · 2026"
lang: "fa"
dir: "rtl"
translation: "tangram-impostors-v3"
image: "/assets/img/blog/tangram-impostors-v3/cover.jpg"
---

<div class="tangram-embed" data-pagefind-ignore="all">
  <iframe
    src="/demos/tangram-impostors-v3/index.html?embed=1&lang=fa&theme=dark"
    title="دموی تعاملی ایمپاستر هشت‌وجهی Tangram 6+1 نسخهٔ ۳"
    loading="eager"
    allow="fullscreen"
  ></iframe>
  <div class="tangram-embed-bar">
    <span>دموی زندهٔ WebGL2 (نسخهٔ ۳)</span>
    <a href="/demos/tangram-impostors-v3/?lang=fa&theme=dark" target="_blank" rel="noopener noreferrer" data-astro-reload>نمایش تمام‌صفحه</a>
  </div>
</div>

## توی نسخهٔ ۳ چه چیزی عوض شده:

توی [نوشتهٔ نسخهٔ اول](/writing/tangram-impostors-fa/)، روش **Tangram 6+1** ایمپاسترهای درختی رو با ۱ تا ۳ ذوزنقهٔ افقی روی هم (`2` تا `6` مثلث فعال) و یه LOD دور تک‌مثلثی (**Far1**) زیر `18 px` برش می‌زد. اون نسخه به‌طور میانگین روی هر سه گونه از ستارهٔ ۱۶ مثلثی جلو بود، اما قفل شدن روی نوارهای افقی کنار شاخه‌های کج فضای خالی جا می‌ذاشت و توی نمای بالای کاج به Star 16 می‌باخت.

**Tangram 6+1 نسخهٔ ۳** قید نوار افقی رو برمی‌داره و سقف مثلث‌ها رو همون حداکثر ۶ تا نگه می‌داره. حالا هر ردیف جدول یه چندضلعی سادهٔ تطبیقی با `3` تا `6` مثلث (`5` تا `8` رأس آزاد، مثلث‌بندی‌شده با درخت گوشواره و زاویهٔ حداقل `18°`) ذخیره می‌کنه، توی `20 B` جا می‌شه (`6 × RGBA16UI` روی GPU، هر مثلث ۱ تکسل) و اطلسش روی CPU به‌صورت قطعی پخته می‌شه تا دسکتاپ و موبایل بایت‌به‌بایت یکسان باشن.

بالا می‌تونین درخت رو بچرخونین، «خطوط» رو روشن کنین تا مثلث‌های آزاد رو ببینین یا گونه رو عوض کنین. برای تست روی گرافیک خودتون، <a href="/demos/tangram-impostors-v3/?lang=fa&amp;theme=dark#forest" data-astro-reload>بنچمارک جنگل ۵۰ هزار درختی</a> رو باز کنین.

<video class="tangram-video-wide" controls playsinline preload="metadata" width="1280" height="720" poster="/assets/img/blog/tangram-impostors-v3/video-poster.jpg" aria-label="ویدیوی ۲۳ ثانیه‌ای مقایسهٔ Tangram 6+1 نسخهٔ ۱ و نسخهٔ ۳"><source src="/assets/video/blog/tangram-v3-vs-v1.mp4" type="video/mp4" /></video>

_ویدیوی ۲۳ ثانیه‌ای مقایسهٔ مستقیم نوارهای افقی نسخهٔ اول با برش‌های رأس‌آزاد نسخهٔ سوم روی هر سه گونه، همراه با نمای ۸۵ درجهٔ کاج و خروجی واقعی روی گوشی._

## رها کردن مثلث‌ها از نوارهای افقی:

ذوزنقه‌های افقی روی تنهٔ صاف و متقارن خوب جواب می‌دن، اما درخت واقعی خم می‌شه و شاخه‌هاش نامتقارن باز می‌شن. هر جا یه شاخه از یه طرف بیرون بزنه، نوار افقی مجبوره کل اون ارتفاع رو پهن نگه داره و طرف دیگه آسمان خالی رو شید کنه.

![مقایسهٔ هم‌دوربین درخت پهن‌برگ بین نوارهای افقی نسخهٔ ۱ و برش ۶ مثلثی رأس‌آزاد نسخهٔ ۳](/assets/img/blog/tangram-impostors-v3/broadleaf-v1-vs-v3.jpg)
_نمای هم‌دوربین پهن‌برگ: نوارهای افقی نسخهٔ ۱ (چپ) کنار مثلث‌های رأس‌آزاد نسخهٔ ۳ (راست)._

با آزاد شدن `5` تا `8` رأس محیطی، یه ضلع مایل مستقیم کنار تنه می‌شینه، زیر شاخه‌های پایینی فرو می‌ره و دور تاج جمع می‌شه. روی میانگین نماهای نیم‌کرهٔ بالایی در ردهٔ دور (قبل از حاشیهٔ MSAA)، نسخهٔ ۳ به‌ترتیب **۳۸٪**، **۳۲٪** و **۴۲٪** از آسمان خالیِ باقی‌مونده در نسخهٔ اول رو حذف می‌کنه و روی نماهای تست‌شده با `4× MSAA` دقیقاً `0 px` برش خطا داره:

| گونه | سطح درخت | شید نسخهٔ ۱ | شید نسخهٔ ۳ | کاهش آسمان خالی |
|---|---:|---:|---:|---:|
| پهن‌برگ | ۲۸٫۵٪ | ۵۴٫۰٪ | ۴۴٫۴٪ | <bdi dir="ltr">-38%</bdi> |
| کاج | ۲۰٫۰٪ | ۴۳٫۱٪ | ۳۵٫۷٪ | <bdi dir="ltr">-32%</bdi> |
| بادخورده | ۱۳٫۸٪ | ۳۴٫۷٪ | ۲۵٫۹٪ | <bdi dir="ltr">-42%</bdi> |

کف زاویهٔ همهٔ مثلث‌های پخته‌شده روی `>= 18°` بسته شده و توی هر سه گونه `0` مثلث سوزنی (sliver) داریم. این کف زاویه باعث می‌شه گسترش لبه‌ها برای گارد MSAA تیز و بی‌حساب نشه و مثلث‌های خیلی باریک بلوک‌های ۲×۲ پیکسل GPU رو هدر ندن.

![نمای اصلی درخت پهن‌برگ در نسخهٔ ۳ با شش مثلث فیت‌شدهٔ فیروزه‌ای](/assets/img/blog/tangram-impostors-v3/cover.jpg)
_پهن‌برگ در نسخهٔ ۳: شش مثلث فیت‌شده تنه و زیرشاخه‌ها رو دنبال می‌کنن و هیچ زاویه‌ای زیر ۱۸ درجه ندارن._

چون تعداد مثلث‌ها برای هر زاویه از `3` تا `6` تغییر می‌کنه، نماهای ساده‌تر مثلث‌های اضافه رو می‌ندازن و نماهای نامتقارن هر ۶ مثلث رو دقیقاً جایی خرج می‌کنن که فضای خالی بیشتره.

![نمایش کنارهم پهن‌برگ، کاج و بادخورده با خطوط برش Tangram 6+1 نسخهٔ ۳](/assets/img/blog/tangram-impostors-v3/species-strip.jpg)
_هر سه گونهٔ پهن‌برگ، کاج و بادخورده در نسخهٔ ۳ داخل پوسته‌های تطبیقی ۳ تا ۶ مثلثی._

## بستن شکاف نمای بالای ۸۵ درجهٔ کاج:

توی نسخهٔ اول، نمای نزدیک به عمود (`85°`) روی کاج همون نقطهٔ ضعفی بود که Star 16 مساحت کمتری می‌گرفت. از بالا، سایهٔ کاج گرد می‌شه؛ نوارهای افقی نسخهٔ اول در `85°` حدود `44.7%` کارت رو شید می‌کردن و قلهٔ نمودار نسخهٔ اول در `80°` حتی به `52.5%` می‌رسید.

![مقایسهٔ هم‌دوربین کاج در زاویهٔ ۸۵ درجه بین نسخهٔ ۱ با ۴۴٫۷ درصد و نسخهٔ ۳ با ۳۱٫۳ درصد مساحت شیدشده](/assets/img/blog/tangram-impostors-v3/conifer-85-v1-vs-v3.jpg)
_کاج در نمای ۸۵ درجه از بالا (سطح درخت ۱۹٫۱٪): نسخهٔ ۱ با ۴۴٫۷٪ در برابر نسخهٔ ۳ با ۳۱٫۳٪._

وقتی رأس‌ها آزاد باشن، تا ۸ نقطهٔ محیطی خود تاج گرد رو دور می‌زنن و دیگه نیازی به قاب‌های افقی نیست. روی میانگین ۴۸ آزیموت ردهٔ دور در زاویهٔ `85°` (سطح واقعی درخت `19.1%`)، نسخهٔ ۳ مساحت شیدشدهٔ کاج رو از **`44.7%` به `31.3%`** می‌آره پایین، از Star 16 (`38.3%`) هم جلو می‌زنه و تقاطع بالای سر رو کاملاً حذف می‌کنه.

## داخل جدول ۲۰ بایتی و شیدر تک‌تکسلی:

ساختار اطلس همون شبکهٔ نیم‌هشت‌وجهی `8×8` (`64` تایل `256 px` با حاشیهٔ `4 px`) توی [نوشتهٔ نسخهٔ اول](/writing/tangram-impostors-fa/) هست، ولی دو تغییر کلیدی برش رو خیلی تنگ‌تر کرده:

- **جدول ریزتر `28×28`.** با ۴ برابر کردن تقسیم سلول‌های `7×7`، هر ردهٔ فاصله `1,568` ردیف نیم‌کرهٔ بالا و `112` ردیف زیر افق داره. کاج و بادخورده دو ردهٔ فاصله (`>= 6R` دور و `2.35R` تا `< 6R` نزدیک) و جمعاً **`3,360` ردیف** دارن. پهن‌برگ یه تقسیم نزدیک اضافی روی **`3.4R`** می‌گیره و به **`4,928` ردیف** می‌رسه تا جابه‌جایی پرسپکتیو از نزدیک کنترل بشه.
- **آستانهٔ تنگ‌تر `0.37` برای `A2C`.** توی حالت ترکیبی alpha-to-coverage، آستانهٔ آلفا از `0.01` نسخهٔ اول به `0.37` (`A2C_ALPHA_MIN`) رفته تا هاله‌های تقریباً شفاف لبه، چندضلعی برش رو بی‌جهت بزرگ نکنن.

هر ردیف پخته‌شدهٔ نسخهٔ ۳ روی دیسک فقط **`20` بایت** جا می‌گیره: `16` بایت برای حداکثر `8` رأس کوانتیزه‌شده در بازهٔ `[-0.25, 1.25]` و یه کلمهٔ ۳۲ بیتی (little-endian) برای درخت گوشواره (`triCount - 3` توی بیت‌های `0..1` و تا پنج جفت ۶ بیتی برای یال والد توی بیت‌های `2..31`). مقدار `0xFFFFFFFF` یعنی ردیف نامعتبره و شیدر امن برمی‌گرده به کارت ۲ مثلثی. ردیف **Far1** هم همون `8` بایت می‌مونه (`896` ردیف در جدول مقایسه).

![چیدمان جدول جستجوی نسخهٔ ۳ با ۲۰ بایت بسته‌بندی، ۶ تکسل RGBA16UI در GPU و ردیف ۸ بایتی Far1](/assets/img/blog/tangram-impostors-v3/lut-layout.svg)
_چیدمان ۲۰ بایتی هر ردیف Tangram نسخهٔ ۳، باز شدن آن به ۶ تکسل RGBA16UI (یک تکسل برای هر مثلث) و ردیف ۸ بایتی Far1._

موقع بارگذاری، انجین گواهی درشت و ریز اطلس رو با بایت‌های اطلس زنده چک می‌کنه و هر ردیف معتبر ۲۰ بایتی رو به **`6 × RGBA16UI`** باز می‌کنه (`(v0, v1, v2, count | (mask << 3))`). این چیدمان ورتکس شیدر رو خیلی سبک نگه می‌داره: هر رأس فقط **یک `texelFetch`** می‌زنه، هر سه گوشهٔ مثلثش رو می‌خونه و فقط لبه‌های بیرونی رو به اندازهٔ گارد MSAA باز می‌کنه، در حالی که درزهای داخلی روی همون همپوشانی `1/1024` می‌مونن.

## برش یکسان روی گرافیک دسکتاپ و موبایل:

کارت‌های گرافیک مختلف پیکسل‌های لبهٔ مثلث‌های ریز برگ رو دقیقاً یک‌جور رستر نمی‌کنن. وقتی اطلس موقع اجرا روی GPU پخته بشه، یه اختلاف یک‌پیکسلی بین درایور دسکتاپ و گرافیک موبایل می‌تونه گواهی اطلس رو رد کنه و ایمپاستر رو برگردونه روی کارت ساده.

توی نسخهٔ ۳، فایل `src/core/atlas-raster.ts` هر ۶۴ نمای اطلس رو با همان ۴ رینگ پخش رنگ لبه به‌صورت قطعی روی CPU رستر می‌کنه. در نتیجه دسکتاپ و موبایل دقیقاً بایت‌های یکسان می‌گیرن، گواهی یکسان رو پاس می‌کنن و برش‌های کاملاً یکسان می‌کشن.

<img src="/assets/img/blog/tangram-impostors-v3/phone-windswept.png" alt="اسکرین‌شات واقعی گوشی از Tangram 6+1 نسخهٔ ۳ روی درخت بادخورده با ۳۲ درصد شید روی ۱۴ درصد درخت" width="1170" height="2532" loading="lazy" style="display: block; max-width: min(320px, 100%); margin: 24px auto;" />

_اجرای واقعی درخت بادخورده روی گوشی: Tangram فقط ۳۲٪ کارت رو روی درخت ۱۴٪ شید می‌کنه (در برابر ۴۴٪ برای Star 16)، کاملاً مطابق خروجی دسکتاپ._

## زمان اجرای جنگل ۵۰ هزار درختی روی Radeon (بیلد نسخهٔ ۳):

این عددها چهار روش برش رو **داخل همین بیلد منتشرشدهٔ نسخهٔ ۳** با هم مقایسه می‌کنن (`50,000` درخت، `4× MSAA`، مرز `18 px` برای Far1، نمای `1440×900` و بافر `979×900` روی گرافیک یکپارچهٔ AMD Radeon با ANGLE D3D11) و بنچمارک زمانی نسخهٔ ۳ در برابر نسخهٔ ۱ **نیستن**. هر خانه حاصل `216` نمونهٔ معتبر `gpu-query` در ۲۷ دور جفت‌شده و متوازن هست (`0` نمونهٔ تخمینی) و تعداد درخت‌های نزدیک و دور بین Star 16+1 و Tangram 6+1 کاملاً برابر بوده.

میانه / صدک ۹۵ زمان GPU بر حسب میلی‌ثانیه (عدد کمتر سریع‌تره؛ ستون آخر نسبت میانه به Star 16+1):

<table dir="ltr" style="font-variant-numeric: tabular-nums;">
  <thead>
    <tr>
      <th dir="rtl">صحنه</th>
      <th style="text-align: right; white-space: nowrap;">Card 2</th>
      <th style="text-align: right; white-space: nowrap;">Star 16</th>
      <th style="text-align: right; white-space: nowrap;">Star 16+1</th>
      <th style="text-align: right; white-space: nowrap;">Tangram 6+1</th>
      <th style="text-align: right; white-space: nowrap;">vs 16+1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">پهن‌برگ، <bdi dir="ltr">8°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">82.66 / 86.86</td>
      <td style="text-align: right; white-space: nowrap;">97.71 / 102.81</td>
      <td style="text-align: right; white-space: nowrap;">92.00 / 96.39</td>
      <td style="text-align: right; white-space: nowrap;">78.10 / 82.21</td>
      <td style="text-align: right; white-space: nowrap;">-15.1%</td>
    </tr>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">پهن‌برگ، <bdi dir="ltr">45°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">68.07 / 73.71</td>
      <td style="text-align: right; white-space: nowrap;">76.51 / 81.64</td>
      <td style="text-align: right; white-space: nowrap;">74.54 / 80.14</td>
      <td style="text-align: right; white-space: nowrap;">62.12 / 66.98</td>
      <td style="text-align: right; white-space: nowrap;">-16.7%</td>
    </tr>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">کاج، <bdi dir="ltr">45°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">58.30 / 66.00</td>
      <td style="text-align: right; white-space: nowrap;">58.78 / 65.88</td>
      <td style="text-align: right; white-space: nowrap;">57.70 / 65.54</td>
      <td style="text-align: right; white-space: nowrap;">46.92 / 53.11</td>
      <td style="text-align: right; white-space: nowrap;">-18.7%</td>
    </tr>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">کاج، <bdi dir="ltr">85°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">19.38 / 20.65</td>
      <td style="text-align: right; white-space: nowrap;">17.30 / 18.23</td>
      <td style="text-align: right; white-space: nowrap;">17.24 / 18.24</td>
      <td style="text-align: right; white-space: nowrap;">11.47 / 12.38</td>
      <td style="text-align: right; white-space: nowrap;">-33.5%</td>
    </tr>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">بادخورده، <bdi dir="ltr">45°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">45.61 / 51.21</td>
      <td style="text-align: right; white-space: nowrap;">42.76 / 47.69</td>
      <td style="text-align: right; white-space: nowrap;">41.72 / 47.06</td>
      <td style="text-align: right; white-space: nowrap;">29.94 / 34.37</td>
      <td style="text-align: right; white-space: nowrap;">-28.2%</td>
    </tr>
    <tr>
      <td dir="rtl" style="white-space: nowrap;">بادخورده، <bdi dir="ltr">85°</bdi></td>
      <td style="text-align: right; white-space: nowrap;">18.36 / 19.58</td>
      <td style="text-align: right; white-space: nowrap;">16.02 / 17.42</td>
      <td style="text-align: right; white-space: nowrap;">15.96 / 17.30</td>
      <td style="text-align: right; white-space: nowrap;">9.71 / 10.65</td>
      <td style="text-align: right; white-space: nowrap;">-39.2%</td>
    </tr>
  </tbody>
</table>

توی هر شش صحنه، Tangram 6+1 نسبت به Star 16+1 بین **`-15.1%` تا `-39.2%`** زمان GPU کمتری مصرف کرده (`-18.8%` تا `-39.4%` نسبت به Star 16 و `-5.5%` تا `-47.1%` نسبت به Card 2). بیشترین سود دقیقاً توی نماهای خلوت بالای سر دیده می‌شه: `-33.5%` روی کاج `85°` و `-39.2%` روی بادخورده `85°`. برای مقایسه روی گرافیک خودتون، <a href="/demos/tangram-impostors-v3/?lang=fa&amp;theme=dark#forest" data-astro-reload>بنچمارک جنگل ۵۰ هزار درختی</a> رو اجرا کنین.

## سورس، ریلیز و آرشیو نسخهٔ اول:

- **بستهٔ انتشار:** [ریلیز `v3.0.0` روی گیت‌هاب](https://github.com/omid3098/tangram-impostors/releases/tag/v3.0.0)
- **سورس کامل و کد پخت:** [مخزن `omid3098/tangram-impostors` در گیت‌هاب](https://github.com/omid3098/tangram-impostors)
- **پست و دموی نسخهٔ اول:** [نوشتهٔ نسخهٔ اول Tangram 6+1](/writing/tangram-impostors-fa/)

برای بیلد محلی یا پخت دوبارهٔ یک گونه از مخزن (Node.js نسخهٔ ۲۲ به بالا و npm):

```sh
npm ci
npm run build
npm run bake:cutouts -- broadleaf
```

## منابع و اعتبارها:

- ایدهٔ برش <bdi dir="ltr">Star Polygon Rays</bdi> از <a dir="ltr" href="https://x.com/LincolnMargison/status/2127937794999799898">Lincoln Margison</a>
- روش برش نواری از <bdi dir="ltr">Kvyverse</bdi> در <bdi dir="ltr">Octahedral Tree Impostors</bdi>
- ایمپاسترهای هشت‌وجهی: Ryan Brucks (2018)
