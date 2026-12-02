# د. ماير أشرف — حرية الحركة

موقع عربي بتجسيد ثلاثي الأبعاد لهيكل عظمي كامل يتحرك مع التمرير.

الواجهة المنشورة: https://MinaSaad123.github.io/dr-meyer-cinematic/

GitHub Pages يعرض الواجهة فقط. إرسال التقييمات مقفول حتى ربط خادم. كود الخادم الأصلي في app/api مع D1، والحذف متوقف لحين ضبط ADMIN_EMAIL. لا توجد كلمات مرور مشرف داخل الواجهة.

بناء Pages: `npx vite build --config vite.pages.config.mjs`. تفاصيل الخادم في SETUP.md.


## 3D anatomy model
BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 Japan. Bundled via OrganUI Skeleton. See public/models/ATTRIBUTION.md for provenance, modifications and model license. The model license is separate from website code.

## Firebase reviews on GitHub Pages
The Pages build uses the independent Firebase project `dr-mayer-clinic-2026` with public reads and anonymous authenticated submissions. Rules in `firestore.rules` validate all fields, permit creation only at the caller's UID, deny edits, and require the server-issued `admin` custom claim for deletion. Each anonymous browser identity can create one review; this is not a guarantee of one review per person.

Mayer's administrator identity is intentionally pending. Once his account is supplied, enable the Google provider, choose the clinic's support email, set `admin: true` on his Firebase Auth user with the Admin SDK, then set `adminLoginEnabled` to true in `public/firebase-config.json` and rebuild. Never grant admin from browser code. No administrator has been assigned automatically.

The first downward scroll starts a 5.5-second skeleton sequence. It pauses when the page is hidden, the section is out of view, or the pause button is pressed. Reduced-motion preferences keep a static presentation. Scrolling remains available throughout.
