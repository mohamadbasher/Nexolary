# تسليم موقع Nexolary الجديد (النسخة 2)

**الحالة:** مبني ومفحوص على الجهاز فقط. الموقع الحي nexolary.com لم يتغيّر، ولم يُرفع شيء إلى GitHub أو Vercel.

## تشغيله
```
cd C:\Users\moham\nexolary
npm run build
npm run start:local
```
ثم افتح http://localhost:3400 (العبرية) أو /ar أو /en. لوحة الموظفين على /admin.

## أين كل شيء
- الفرع: `rebuild-v2`. الموقع القديم محفوظ في الوسم `v1-legacy` وفي المجلد `C:\Users\moham\nexolary-legacy-v1`.
- النصوص: مجلد `content/` (عربي `ar.ts`، عبري `he.ts`، إنجليزي `en.ts`).
- القرارات والاختلافات عن الخطة: `docs/decisions.md`.
- خطوات النشر (لا تُنفَّذ إلا بموافقتك): `docs/release.md`.
- ما تم فحصه وما لم يُفحص: `docs/evidence/matrix.md`.
- ما نحتاجه منك: `docs/owner-inputs.md`.
- دليل اللوحة: `docs/admin-handbook-ar.md`.

## قبل النشر
راجع `docs/owner-inputs.md`: تأكيد أرقام التواصل، اعتماد الشعار، مراجعة النصوص، مراجعة الصفحات القانونية، قاعدة بيانات Postgres، ومفاتيح Vercel. ثم تجربة على Preview قبل الموقع الحي.
