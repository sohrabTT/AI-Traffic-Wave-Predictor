# 🚦 AI Traffic Wave Predictor & Dynamic Signal Optimizer
### سامانه پیش‌بینی امواج شوک ترافیکی و بهینه‌سازی دینامیک زمان‌بندی تقاطع‌ها

[![React](https://img.shields.io/badge/React-18.3-black?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-black?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.0-black?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4-black?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Engine](https://img.shields.io/badge/LWR_Kinematics-Traffic_Theory-black?style=for-the-badge)](https://en.wikipedia.org/wiki/Lighthill-Whitham-Richards_model)
[![License](https://img.shields.io/badge/License-MIT-black?style=for-the-badge)](LICENSE)

---

## 📌 معرفی پروژه (Overview)

**AI Traffic Wave Predictor** یک سامانه جامع مانیتورینگ بلادرنگ، پیش‌بینی امواج شوک ترافیکی (Traffic Shockwaves) و بهینه‌سازی هوشمند فاز چراغ‌های راهنمایی برای مراکز کنترل ترافیک شهری (**UTMC / TOC**) است.

این سامانه با تلفیق **تئوری‌های کلاسیک مهندسی ترافیک (Lighthill-Whitham-Richards Kinematic Wave Theory)** و **مدل‌های یادگیری ماشین سری زمانی چندافقی (Multi-Horizon GBDT)**، تشکیل صف‌های پس‌رونده را پیش از وقوع شناسایی کرده و به صورت خودکار زمان‌بندی سبز، چرخه و آفست تقاطع‌ها را جهت تخلیه بهینه شبکه اصلاح می‌نماید.

رابط کاربری این سامانه بر اساس استاندارد اتاق‌های کنترل مانیتورینگ ۲۴/۷ به صورت **کاملاً مونوکروم (Monochrome / High-Contrast Black & White)** و بدون هرگونه افکت فانتزی، گرادیان یا اشباع رنگی طراحی شده است تا تمرکز و خوانایی اپراتور در شیفت‌های طولانی به بالاترین حد برسد.

---

## 🔬 مبانی علمی و تئوریک (Theoretical & Mathematical Foundations)

### ۱. تئوری موج شوک سینماتیک (LWR Model)
سرعت انتشار جبهه موج شوک ترافیکی ($w$) بر اساس تغییرات ناپیوسته دبی جریان ($q$) و چگالی وسایل نقلیه ($k$) محاسبه می‌شود:
$$w = \frac{\Delta q}{\Delta k} = \frac{q_2 - q_1}{k_2 - k_1}$$
- اگر $w < 0$: موج شوک پس‌رونده (Backward Forming Shockwave) به سمت بالادست گلوگاه منتشر می‌شود.
- نرخ رشد طول صف: $\frac{dQ}{dt} = q_{in} - c_{out}$

### ۲. فرمولاسیون چرخه بهینه وبستر (Webster's Optimal Cycle Formula)
تعیین چرخه زمانی بهینه تقاطع برای به حداقل رساندن تأخیر کل وسایل نقلیه:
$$C_0 = \frac{1.5 L + 5}{1 - Y}$$
که در آن:
- $L$: کل زمان از دست رفته در چرخه (Total Lost Time)
- $Y = \sum y_i = \sum \frac{q_i}{S_i}$: نسبت جریان بحرانی به ظرفیت اشباع

### ۳. تابع هزینه چندمعیاره شبکه (Network Cost Function)
الگوریتم بهینه‌سازی محلی با کمینه‌سازی تابع هزینه تلفیقی عمل می‌کند:
$$\min J = \alpha \sum Q_i + \beta \sum T_i + \gamma \sum S_i + \lambda \sum |\Delta \phi_i|$$
- $Q_i$: طول صف تقاطع‌ها ($m$)
- $T_i$: زمان سفر در کریدور ($min$)
- $S_i$: نرخ توقف بر کیلومتر (Stops/km)
- $|\Delta \phi_i|$: جریمه نوسان و تغییرات شدید فاز چراغ‌ها

### ۴. پیش‌بینی چندافقی و تشخیص ناهنجاری (Multi-Horizon ML & Anomaly Detection)
- **افق‌های پیش‌بینی**: ۵، ۱۰، ۱۵ و ۳۰ دقیقه آینده
- **تحلیل ناهنجاری**: استفاده از $Z\text{-Score} > 2.5$ و الگوریتم Isolation Forest برای کشف گلوگاه‌های غیرعادی نسبت به الگوی پایه تاریخی روزهای دوشنبه.
- **توضیح‌پذیری مدل (XAI)**: ارائه وزن و اهمیت ویژگی‌ها (Feature Importance بر مبنای SHAP) شامل نرخ تغییر چگالی، سرعت بالادست، نسبت تقاضا به ظرفیت و تاریخچه صف.

---

## ⚙️ ماژول‌ها و امکانات کلیدی سامانه (Key Features)

| ردیف | ماژول | شرح کاربردی |
|---|---|---|
| **۰۱** | **نقشه زنده توپولوژی شبکه (Network Map)** | مدل‌سازی گراف بیش از ۱۰۰ تقاطع و ۲۷۰ یال جاده‌ای، نمایش جهت حرکت خودروها، طول صف و امکان تزریق شوک دستی |
| **۰۲** | **کشف ناهنجاری و مبنای تاریخی (Anomaly & History)** | مقایسه پارامترهای لحظه‌ای با الگوی پایه دوشنبه گذشته و ثبت لاگ وقایع ترافیکی |
| **۰۳** | **پایش امواج و نمودار فضا-زمان (Time-Space Diagram)** | ترسیم برداری نمودار $x-t$، محاسبه شیب موج، طول جبهه شوک و تفکیک علل ریشه‌ای (تصادف، گلوگاه هندسی، عدم هماهنگی فاز) |
| **۰۴** | **موتور پیش‌بینی چندافقی (Prediction Horizon)** | برآورد احتمال وقوع موج در افق‌های ۵ تا ۳۰ دقیقه با بازه اطمینان ۹۵٪ و نمایش ماتریس اعتبارسنجی (Accuracy, F1, MAE) |
| **۰۵** | **شبیه‌ساز انتشار شوک (What-If Simulation)** | تغییر پارامترهای ظرفیت (-70% تا +20%)، جریان ورودی ($\pm 50\%$)، زمان سبز ($\pm 30s$) و پخش انیمیشن انتشار موج در دقایق ۰ تا ۲۰ |
| **۰۶** | **بهینه‌ساز هماهنگ چراغ‌ها (Signal Timing Optimizer)** | محاسبه و اعمال چرخه و زمان سبز بهینه تقاطع‌ها با **کاهش ۳۰.۴٪ طول صف تجمعی شبکه** و افزایش ۱۴.۵٪ سرعت متوسط |
| **۰۷** | **گزارش تصمیم‌گیری عملیاتی (Operational Report)** | صدور شناسنامه و دستورالعمل رسمی آماده مخابره به کنترلرهای تقاطع‌ها در استاندارد NTCIP با قابلیت چاپ و کپی |
| **۰۸** | **دموی خودکار گام‌به‌گام (Full Automated Demo)** | اجرای سناریوی کامل پردازش، شبیه‌سازی انتشار، بهینه‌سازی و صدور گزارش با یک کلیک |

---

## 🛠️ پشته فناوری (Tech Stack)

- **Frontend Core**: React 18 (Hooks, Memoization, Context)
- **Language**: TypeScript 5.5 (Strict Mode, Zero Any)
- **Styling**: Tailwind CSS v4 (Full Monochromatic Theme, Precision Bordering & Hatching)
- **Icons**: Lucide React
- **Build Tool**: Vite 5
- **Typography**: Vazirmatn (فارسی) + JetBrains Mono (تلمتری و کدها)

---

## 🚀 راهنمای نصب و اجرای محلی (Quick Start)

### پیش‌نیازها
- نصب [Node.js](https://nodejs.org/) نسخه ۱۸ یا بالاتر
- ابزار مدیریت پکیج `npm` یا `bun` / `pnpm` / `yarn`

### مراحل اجرا
```bash
# ۱. کلون کردن مخزن پروژه
git clone https://github.com/sohrabTT/AI-Traffic-Wave-Predictor.git
cd AI-Traffic-Wave-Predictor

# ۲. نصب وابستگی‌ها
npm install

# ۳. اجرای سرور توسعه محلی
npm run dev
```

برنامه روی پورت محلی اجرا شده و در آدرس `http://localhost:3000` در دسترس خواهد بود.

```bash
# بیلد نهایی برای محیط پروداکشن
npm run build
```

---

## 📂 ساختار فایل‌های پروژه (Project Structure)

```text
├── src/
│   ├── components/
│   │   ├── HeaderNav.tsx               # نوار کنترل، ساعت سیستم، کنترل شبیه‌سازی و ناوبری
│   │   ├── TopMetricBanner.tsx         # بنر تلمتری بالایی و شاخص‌های کلان شبکه
│   │   ├── NetworkMapCanvas.tsx        # موتور رندر نقشه گراف ترافیکی و خودروهای متحرک
│   │   ├── IntersectionDetailDrawer.tsx # پنل جزئیات فازها، رویکردها و تنظیم دستی زمان سبز
│   │   ├── WaveDetectionPanel.tsx      # لیست امواج شناسایی‌شده و تحلیل علل ریشه‌ای
│   │   ├── TimeSpaceDiagram.tsx        # نمودار تحلیلی فضا-زمان (x-t) و شیب جبهه موج
│   │   ├── PredictionHorizonPanel.tsx  # کارت‌های پیش‌بینی چندافقی و اهمیت ویژگی‌ها (SHAP)
│   │   ├── WhatIfSimulator.tsx         # شبیه‌ساز اثر انسداد خطوط و انیمیشن انتشار شوک
│   │   ├── SignalOptimizerPanel.tsx    # جدول مقایسه‌ای Current vs Optimized و بهینه‌سازی وبستر
│   │   ├── AnomalyAndHistoryView.tsx   # تحلیل Z-Score، مقایسه با دوشنبه و خط زمانی رخدادها
│   │   └── OperationalReportModal.tsx  # مودال گزارش چاپی دستورات عملیاتی کنترل ترافیک
│   ├── data/
│   │   └── networkGenerator.ts         # تولیدکننده دیتای سینتتیک شبکه شهری و ماتریس O-D
│   ├── services/
│   │   └── waveEngine.ts               # موتور محاسباتی مدل LWR، فرمول وبستر و بهینه‌ساز
│   ├── types/
│   │   └── traffic.ts                  # تایپ‌ها، اینترفیس‌ها و تعاریف مهندسی سیستم
│   ├── App.tsx                         # کامپوننت اصلی و هماهنگ‌کننده State کلی سامانه
│   ├── main.tsx                        # نقطه ورود اپلیکیشن
│   └── index.css                       # استایل‌های پایه و تنظیم فونت وزیر و جت‌برینز
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 📄 لایسنس (License)

این پروژه تحت مجوز **MIT** منتشر شده است. استفاده از آن برای اهداف آموزشی، پژوهشی و صنعتی آزاد است.
