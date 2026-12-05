# أُنس — UNS ♡

## تشغيل محلي (Node.js 22)
```powershell
npm install
npm test
npm run dev
```
اللعب المحلي متاح دون Firebase. اختبر البناء باستخدام `npm run build`.

## اللعب عبر الإنترنت
1. افتح https://console.firebase.google.com وأنشئ مشروعاً وخدمة Web App.
2. فعّل Authentication > Sign-in method > Email/Password. أنشئ حسابين فقط من Users (لك ولزوجتك)، بكلمتي مرور مختلفتين. انسخ UID لكل حساب.
3. أنشئ Cloud Firestore في Production mode. افتح Rules وانسخ firestore.rules.template بعد استبدال REPLACE_UID_1 و REPLACE_UID_2 بالقيم الحقيقية، ثم Publish. لا تستخدم قواعد مفتوحة.
4. انسخ .env.example إلى .env.local وضع قيم Firebase Web App config. أعد تشغيل Vite. أضف نطاق GitHub Pages إلى Authentication > Settings > Authorized domains إن لزم.
5. سجّل الدخول بحسابك وأنشئ غرفة، وانسخ رابطها. افتح الرابط على هاتف زوجتك وسجّل الدخول بحسابها ثم اضغط انضمام. لا تشارك كلمات المرور في المستودع.

## النشر
أنشئ مستودعاً جديداً باسم UNS. لا تستبدل باقة الورود.
في Settings > Secrets and variables > Actions > Variables أنشئ المتغيرات الأربعة الموجودة في .env.example بالقيم نفسها. إعدادات Firebase Web App ليست كلمات مرور؛ الحماية تعتمد على قواعد Firestore.
في Settings > Pages اختر GitHub Actions. ثم من مجلد المشروع:
```powershell
git init
git add .
git commit -m "أُنس — UNS"
git branch -M main
git remote add origin https://github.com/AKousaX/UNS.git
git push -u origin main
```
الرابط المتوقع بعد نجاح النشر: https://akousax.github.io/UNS/

## القواعد
Classic: ثلاثة متتالية. Infinite: عند وضع الرابعة في مربع فارغ تختفي الأقدم. Gobblet: قطعتان من كل حجم لكل لاعب؛ الأكبر يغطي الأصغر، ويمكن نقل القطعة الظاهرة الخاصة بك. إذا كشف النقل خط فوز للخصم يفوز الخصم أولاً. حد 200 حركة للتعادل في الأوضاع الممتدة. تبدأ الجولات بالتناوب.

## الحدود
قواعد الوصول تحصر الغرف في الحسابين المحددين. منطق الحركات يعمل على العميل، وليس نظاماً مانعاً للغش بين لاعبين غير موثوقين. لا يوجد مؤشر حضور لحظي أو دردشة. اختبارات منطق الألعاب الأربع نجحت؛ لم يتوفر تثبيت الحزم في بيئة الإنشاء، لذلك بناء الواجهة والاتصال الحقيقي بـ Firebase غير مختبرين. لا تضع معلومات شخصية في مستودع عام.

## Vier Gewinnt (v1.1)
لوحة 7×6؛ اضغط أي مربع في العمود لإسقاط القطعة. أربع قطع أفقياً أو عمودياً أو قطرياً تحقق الفوز. يعمل عبر نفس الغرف وقواعد Firebase. لا يلزم مشروع Firebase جديد. تغيير الوضع يتطلب غرفة جديدة؛ النقاط تخص الغرفة.

## v1.2.0 — كلمات الحب
تضم 16 كلمة عربية وتلميحات، وست محاولات، وعرض RTL دون عكس الحروف. يتبادل اللاعبان التخمين كل جولة، ويحصل الطرف الآخر على نقطة عند نفاد المحاولات. الكلمات ثابتة ومتاحة في كود العميل وحالة الغرفة، لذلك تعتمد اللعبة على اللعب النزيه وليست نظاماً يمنع الغش. لا توجد كلمات مخصصة أو مستويات بعد. تستخدم نفس إعداد Firebase السابق.

## v1.2.1
توسيع بنك الكلمات إلى 184 كلمة عربية فريدة مع تلميحات. لا تتكرر الكلمات داخل الغرفة قبل انتهاء القائمة.

## v1.2.2 — Security & Performance

- Firebase loads dynamically only after selecting the online activation button. Local games do not initialize Firebase.
- Existing game logic, word bank, CSS and Firestore rules are unchanged.
- Preserves the supplied dependency lock and gRPC override. CI uses Node 24 (24.12+ required by Firebase dependencies), npm ci and npm test before building.
- Verification: 11 game tests passed on Node 22.16. Dependency installation was blocked by missing offline cache; TypeScript/build, audit, chunk sizes and live Firebase must be verified on the user's computer. Use Node 24.12+.

## v1.3.0 — Escape Together
Sixth game: cooperative Arabic numerical locks. Choose 3, 5 or 7 locks; each round uses a new seed. Players see separate clues; either can submit an answer. Local play permits switching clue views. Three hints per round; both players earn a point on completion. Online actions use the existing Firestore revision transactions. This is a trusted-player game: the seed and answers can be derived by either client. No guarantee of unique rounds. Existing rules require the two configured UIDs. Local logic tests passed; production build and live Firebase remain to be verified.

## v1.3.1 — Hidden Rooms
Three room themes, clickable objects hiding role-specific clues, color and symbol puzzles. Discovery is local UI state; puzzle progression remains shared. Existing active escape rooms from v1.3.0 should be restarted because puzzle generation changed.

### v1.3.2
مشاهد SVG محلية للغرف الثلاث، عناصر قابلة للاستكشاف، تمييز العنصر المحدد وحالة اكتشاف الدليل. لا توجد ملفات صوتية أو مخزون مفاتيح مستقل بعد.

## v1.3.3
Local per-stage, per-role inventory, tool-gated clues, optional synthesized sound and optional hide/reveal memory challenge. Inventory is not persisted or server-enforced; existing online puzzle protocol unchanged.

## v1.3.4
Cooperative tools are exchanged via shared game state. Both clues must be opened before submitting a code. Create a new room for this version. Online progress persists in Firestore; local play remains in memory. Client-side checks are not server security.

## v1.3.5
خريطة تقدم خطية، ثلاث قصص حتمية حسب seed، وإنجازات الجولة الحالية. لا يوجد سجل دائم أو مؤقت مشترك بعد.

### v1.4.0 — A World for Two
واجهة عربية موحدة، بطاقات اختيار الألعاب، هوية وردية هادئة مع أخضر للمنافس الثاني، وتحديث مظهر اللوحات والأزرار. لم تتغير قواعد الألعاب أو ملفات Firebase. يحتاج البناء ومعاينة المتصفح إلى تحقق محلي.

## v1.4.1
إعدادات صوت وحركة محلية، صوت اختياري عبر Web Audio، واحتفال عند الفوز.

### v1.4.2 — Made for Mobile
- Safe-area padding, preserved pinch zoom, 16px form inputs, compact layouts at 320–480px, larger Arabic keys, accessible piece-size and role selectors.
- Connect Four retains seven columns; narrow screens necessarily have smaller cell targets. Room object buttons move below the artwork on small screens.
- Manual acceptance: test 320/360/390/430px portrait and landscape, iOS Safari and Android Chrome, keyboard opening, zoom, all six games, and two-device Firebase play. These browser/device checks are not yet verified.

### v1.4.3 — Windows compatibility hotfix
Renamed Experience.tsx to ExperienceUI.tsx to avoid case-insensitive module resolution conflicts with experience.ts. Extract into a clean directory or remove the obsolete Experience.tsx file before updating.

## v1.5.0 — Together Online (validation candidate)
- After refreshing, activate online mode again; Firebase Auth restores the account and the last confirmed room is reopened from account-scoped local storage. An explicit invitation URL takes precedence and requires joining manually. Leaving clears the saved room.
- Browser offline events and Firestore snapshot metadata gate online actions. Existing revision transactions reject stale moves. The status describes this device's synchronization, not partner presence. No offline move queue.
- Use firestore.rules.template as the authoritative template. Generate local firestore.rules with npm run rules:prepare from the matching local firestore.test.rules; verify deployed rules separately before publishing. Rules validate document shape, size, revision and server timestamp; game JSON is still trusted client data, not server-validated gameplay.
- 25 unit tests passed on Node 22.16. Production build and live Firebase are not verified here. Test with two distinct accounts: join by link, play each game, refresh both devices, disconnect/reconnect, attempt simultaneous moves, leave and rejoin. Test rejected unauthorized account and malformed writes before deployment.

## v1.7.7
Shared cooperation progress and role-specific guidance based on confirmed game state. No Firebase schema changes.

## v1.7.8 — Adventure Generator
New adventures use adventureVersion 1 to shuffle the three original SVG rooms and eight puzzle kinds deterministically. Six story variants and seeded narrative events are available. Old saves retain their original route and puzzle order. Update both clients before starting a new adventure. No Firebase schema changes. Narrative events are decorative; role-specific mechanics and new room art are not included.
