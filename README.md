# DayMate | رفيق اليوم

مساعد شخصي يعمل 100% دون إنترنت وبدون تسجيل دخول: منظم يومي، مفكرة تعلّم، وشخصية عائمة بحركة إجرائية.
Offline personal assistant: daily planner, notes review, and a floating mascot with procedural motion.

## تشغيل محلي | Run locally
```bash
npm install
npm run dev
```

## بناء APK عبر GitHub | Build the APK on GitHub
1. ارفع المشروع إلى مستودع GitHub (فرع `main`).
2. افتح تبويب **Actions** ثم **Build APK** ثم **Run workflow** (أو يعمل تلقائياً عند كل push).
3. بعد النجاح نزّل `DayMate-apk` من قسم **Artifacts** وثبّت `app-debug.apk`.

الـ APK هنا نسخة ويب داخل غلاف Capacitor، فالشخصية تعمل داخل التطبيق فقط.
للشخصية العائمة فوق التطبيقات استخدم كود أندرويد الأصلي في `src/data/androidCodebase.ts`.

## الكود | Code map
- `src/utils/locomotionPhysics.ts` — محرك حركة الشخصيات | character motion engine
- `src/data/androidCodebase.ts` — ملفات أندرويد (Kotlin) كنصوص | Android Kotlin sources as text
