# شعلة المنجم

موقع أنشئ باستخدام Deployors.

## بنية المشروع

- `index.html` المدخل الرئيسي.
- `styles/` ملفات التصميم، و`scripts/` ملفات التفاعل، مرتبطة من المدخل بترتيبها.
- `pages/` صفحات مكتملة مستقلة في مشاريع البناء المرحلي فقط.
- `404.html` و`robots.txt` و`site.webmanifest` ملفات مساندة للاستضافة.
- `vercel.json` و`netlify.toml` و`package.json` لإعداد الاستضافة والتشغيل المحلي.

## ملفات التصميم

- `styles/tokens.css`
- `styles/base.css`
- `styles/layout.css`
- `styles/components.css`
- `styles/responsive.css`
- `styles/animations.css`
- `styles/deployors-media.css`

## ملفات التفاعل

- `scripts/navigation.js`
- `scripts/game.js`
- `scripts/deployors-media.js`

## التشغيل والرفع

الموقع ملفات ثابتة بلا خطوة بناء: ارفع المجلد كاملًا إلى أي استضافة ملفات ثابتة دون تغيير المسارات، أو شغّله محليًا بالأمر `npm start`.

هذه نسخة مصدر ثابتة وليست خادمًا مستقلًا. وظائف سحابة Deployors وحسابات الزوار والدفع تحتاج الموقع المنشور داخل المنصة؛ نسخ الملفات وحده لا يربطها.
