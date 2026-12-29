<p align="center"><img src="SeyedCutter/panel/assets/logo.gif" width="192" height="192" alt="SeyedCutter"></p>

# SeyedCutter

A **Premiere Pro extension** that turns a CSV cut list into timeline edits. It cuts all tracks at each start and end time, then selects the clips inside those ranges and labels them red. Nothing is deleted, moved or reordered.

<p dir="rtl" lang="fa">افزونهٔ <b>SeyedCutter</b> برای ادوبی پریمیر پرو، بازه‌های زمانی را از فایل CSV می‌خواند و همهٔ ترک‌ها را در ابتدا و انتهای هر بازه برش می‌زند. سپس کلیپ‌های داخل بازه‌ها را انتخاب می‌کند و به آن‌ها برچسب قرمز می‌زند. هیچ کلیپی حذف یا جابه‌جا نمی‌شود. <a href="#fa">راهنمای فارسی</a></p>

![Illustrated timeline showing three CSV ranges, six cuts and red labels on both video and audio tracks](docs/workflow.gif)

The animation illustrates [demo.csv](docs/demo.csv) on a 30-second sequence. The screenshots below show the actual panel rendered in Chrome, before and after loading the same file.

| Choose a CSV | Preview the ranges |
| --- | --- |
| ![SeyedCutter ready to load a CSV](docs/ready.png) | ![Preview of Intro, Interview and Outro with start and end times](docs/preview.png) |

## Quick start

1. Follow the [Windows and macOS installation guide](SeyedCutter/HELP.md), then restart Premiere Pro.
2. Open **Window → Extensions → SeyedCutter** and activate your sequence. For a first run, try a duplicate sequence.
3. Click **Browse** and choose a CSV. The preview updates automatically. Check the ranges and the number of cut points.
4. Click **Cut sequence + Paint RED**. Check the panel status for any failed cuts.

The first two columns give start and end times in **seconds**. The panel ignores the timecode columns and uses the optional fifth column as a display label.

~~~csv
start_seconds,end_seconds,start_tc,end_tc,label
4,8,00:00:04,00:00:08,Intro
13,19,00:00:13,00:00:19,Interview
24,27,00:00:24,00:00:27,Outro
~~~

## How it works

| Component | Technology | Role |
| --- | --- | --- |
| [Panel](SeyedCutter/panel/panel.html) | Adobe CEP, HTML, CSS, JavaScript | Reads the CSV and previews the ranges. |
| [Premiere script](SeyedCutter/panel/jsx/host.jsx) | ExtendScript (JSX), Premiere Pro QE API | Cuts the active sequence, selects clips and applies color label 6. |
| [Installer](SeyedCutter/installer.py) | Python, Windows batch, macOS shell | Installs the extension on Windows and macOS. |

Label 6 can look different with a custom palette. If Premiere cannot label a timeline clip directly, the script tries its source project item, which can affect other uses of that item.

[Full documentation](SeyedCutter/README.md) · [Download v1.0.0](https://github.com/MehdiMM/SeyedCutter/releases/latest) · [Changelog](CHANGELOG.md)

<a id="fa"></a>
<h2 dir="rtl">راهنمای فارسی</h2>

<div dir="rtl" lang="fa">
<p>در تصویر متحرک بالا، سه بازه روی یک سکانس ۳۰ ثانیه‌ای نمایش داده شده‌اند. افزونه در شش نقطه برش می‌زند و طول سکانس تغییری نمی‌کند. این تصویر شبیه‌سازی تایم‌لاین است. دو تصویر ثابت، پنل واقعی افزونه را در مرورگر کروم نشان می‌دهند.</p>
<ol>
<li>طبق <a href="SeyedCutter/HELP.md">راهنمای نصب ویندوز و مک</a> افزونه را نصب کنید و پریمیر را دوباره باز کنید.</li>
<li>از مسیر <b dir="ltr">Window → Extensions → SeyedCutter</b> پنل را باز کنید و سکانس موردنظر را فعال کنید. برای بار اول بهتر است روی یک کپی از سکانس کار کنید.</li>
<li>با دکمهٔ <b>Browse</b> فایل CSV را انتخاب کنید. پیش‌نمایش به‌صورت خودکار نمایش داده می‌شود. بازه‌ها و تعداد نقاط برش را بررسی کنید. برای آزمایش می‌توانید از <a href="docs/demo.csv">فایل نمونه</a> استفاده کنید.</li>
<li>برای اعمال برش‌ها و برچسب‌های قرمز، روی دکمهٔ <b dir="ltr">Cut sequence + Paint RED</b> بزنید. نتیجه را در پایین پنل بررسی کنید.</li>
</ol>
<p><b>ساختار فایل</b> — دو ستون اول، زمان شروع و پایان هر بازه را بر حسب ثانیه مشخص می‌کنند. افزونه دو ستون تایم‌کد را نادیده می‌گیرد. در ستون پنجم می‌توانید برای هر بازه نامی بنویسید تا در پیش‌نمایش نمایش داده شود.</p>
<p><b>فناوری‌ها</b> — پنل بر پایهٔ Adobe CEP و با جاوااسکریپت، HTML و CSS ساخته شده است. اسکریپت ExtendScript با استفاده از رابط QE پریمیر برش‌ها را انجام می‌دهد. برنامهٔ نصب با پایتون نوشته شده است.</p>
<p>اگر رنگ‌های پیش‌فرض پریمیر را تغییر داده باشید، ممکن است برچسب شمارهٔ ۶ قرمز نباشد. اگر پریمیر نتواند برچسب را مستقیماً روی کلیپ اعمال کند، افزونه تلاش می‌کند رنگ فایل منبع را در پنل پروژه تغییر دهد. این تغییر ممکن است روی کلیپ‌های دیگری که از همان منبع استفاده می‌کنند هم اثر بگذارد.</p>
</div>

## Updates

In v1.0.0 and later, click **Check for updates** below the panel controls. Only a manual check contacts GitHub. Review the release notes, finish active jobs, then click **Install** and restart Premiere. Use a writable per-user Adobe CEP extensions folder with the original folder name. The previous installation remains in a backup folder beside extensions.

Release maintainers should publish a stable vX.Y.Z tag with a matching manifest and a ZIP named SeyedCutter-X.Y.Z.zip containing the complete SeyedCutter folder. GitHub must report the asset SHA-256 digest.
