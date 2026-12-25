# wishes — أمنية

منصة لتحقيق أمنيات الأيتام: React + Tailwind، وباك إند Node.js (Express) مع PostgreSQL، ومساعد ذكي عبر LangChain و OpenAI.

## التشغيل على جهازك

المتطلبات: Node.js 20.19 أو أحدث، و PostgreSQL.

1. أنشئ مستخدم وقاعدة بيانات (من `psql`):

   ```sql
   CREATE USER wishes WITH PASSWORD 'CHANGE_DB_PASSWORD';
   CREATE DATABASE wishes OWNER wishes;
   ```

2. انسخ `.env.example` إلى `.env` واملأ القيم:
   - `DATABASE_URL`: نفس كلمة المرور التي اخترتها.
   - `SESSION_SECRET`: نص عشوائي 32 حرفاً على الأقل:
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `ADMIN_PASSWORD`: كلمة مرور الإدارة (10 أحرف على الأقل).
   - `OPENAI_API_KEY`: للمساعد الذكي (بدونه يعمل الموقع ويبقى الشات معطلاً).

3. شغّل:

   ```bash
   npm install
   npm run seed
   npm run dev
   ```

الموقع: `http://localhost:3000`. بدون إعداد SMTP يظهر كود التحقق في نافذة الأوامر (Terminal) أثناء التطوير فقط.

## الرفع على سيرفر (Docker)

المتطلبات: سيرفر Linux فيه Docker، ودومين يشير سجل A فيه إلى السيرفر، والمنفذان 80 و 443 مفتوحان.

1. ارفع المشروع، وأنشئ `.env`، وعبّئ أيضاً:
   - `DOMAIN`: الدومين.
   - `POSTGRES_PASSWORD`: كلمة مرور قوية من أحرف وأرقام فقط.
   - `SMTP_HOST` و `SMTP_PORT` و `SMTP_USER` و `SMTP_PASS` و `SMTP_FROM`: من مزود البريد (إلزامية).

2. شغّل:

   ```bash
   docker compose up -d --build
   ```

شهادة HTTPS تصدر تلقائياً. السجلات: `docker compose logs -f app`.

## قبل الاستقبال الحقيقي للتبرعات

أمر `seed` يضيف **بيانات تجريبية** (أطفال ومتبرعين وحسابات بنكية وهمية). استخدمه للعرض فقط. على سيرفر العرض:

```bash
docker compose exec app npm run seed
```

الموقع الحقيقي يبدأ بقاعدة فارغة، وتضاف الأمنيات وحسابات التحويل من لوحة الإدارة. رسومات الشكر تأتي حالياً من `seed` فقط.

## كيف تُحتسب المساهمات

كل تحويل أو توصيل يُسجل بانتظار التأكيد، ولا يُخصم من الأمنية حتى يغيّر المشرف حالته إلى «مكتمل» من سجل التحويلات. لا يوجد دفع إلكتروني داخل الموقع.

## النسخ الاحتياطي

```bash
docker compose exec db pg_dump -U wishes wishes > backup.sql
```

## الملفات

| المسار | المحتوى |
|---|---|
| `server/routes` | مسارات الـ API |
| `server/schema.sql` | جداول قاعدة البيانات |
| `server/auth.ts` | الجلسات وكلمة مرور الإدارة |
| `src/api.ts` | اتصال الواجهة بالسيرفر |
