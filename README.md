# लोकसाक्षी | Loksakshi News Portal

मराठी डिजिटल वृत्तपत्र. GitHub वर source ठेवण्यासाठी आणि स्वतःच्या Cloudflare account वर deploy करण्यासाठी portable package. मूळ साइटच्या प्रकाशित Version 13, source commit a39de8eeb4cdd10d6540f975ecc0cb0992cce142 वर आधारित.

## काय समाविष्ट आहे?

- `src/`: responsive frontend, HTML/CSS/JS, news portal, Admin UI, e-paper viewer.
- `worker/backend.js`: server-side news, e-paper, PDF/media uploads, settings, ads, clips, roles APIs.
- `worker/access-lock.js`: Admin email/password authorization, rate limit, signed sessions.
- `drizzle/`: D1 SQLite database migrations.
- `vendor/pdfjs/`: PDF viewer आणि संबंधित assets (license समाविष्ट).
- `scripts/`: build, tests, local preview.
- `wrangler.toml`: स्वतंत्र Cloudflare Worker साठी deployment config.
- `.github/workflows/ci.yml`: main branch push/PR केल्यावर source build आणि test.

**सध्याच्या ChatGPT Site मधील runtime database rows, PDF/photos/video files, passwords किंवा credentials या code package मध्ये नाहीत.** नव्या deployment साठी आपला नवीन D1 database व R2 bucket तयार करा. जुना data वेगळा export/import किंवा re-upload करावा लागेल. पूर्वीच्या Site वर याचा कोणताही बदल होत नाही.

## 1. GitHub वर repo तयार करा

1. https://github.com/new उघडा. Repository name: `loksakshi`. सुरुवातीला Private ठेवा.
2. README / .gitignore / license आधी initialize करू नका (या ZIP मध्ये README व .gitignore आहेत).
3. ZIP extract करा आणि या README असलेल्या folder मध्ये Git Bash/Terminal उघडा.
4. आपल्या GitHub repository चा URL वापरून:

```bash
git init
git add .
git commit -m "Initial Loksakshi source"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/loksakshi.git
git push -u origin main
```

आधी GitHub authentication करा. GitHub UI मधून Add files > Upload files हाही पर्याय आहे; nested folders व hidden config files जपण्यासाठी Git CLI उत्तम आहे. ZIP फाइल तशीच repo मध्ये upload करू नका.

## 2. प्रथम स्वतःच्या Cloudflare account वर setup करा

GitHub Pages हे static hosting असल्याने या backend ला चालवू शकत नाही. Cloudflare Workers + D1 + R2 वापरा. Node.js 24+, Git, Cloudflare account आणि R2 activation (लागू असल्यास billing) आवश्यक.

```bash
npm install
npm run build
npm test
npx wrangler login
npx wrangler d1 create loksakshi-db
npx wrangler r2 bucket create loksakshi-media
```

D1 create झाल्यावर मिळालेला खरा database ID `wrangler.toml` मधील `database_id` मध्ये 00000000-0000-0000-0000-000000000000 ऐवजी टाका. जर वेगळे database किंवा bucket नाव निवडले तर config मधील संबंधित नावही बदला. Binding names `DB` आणि `BUCKET` मात्र बदलू नका.

```bash
npm run db:migrate:remote
```

### Production secrets

`.env.production.example` ची प्रत `.env.production` नावाने तयार करा (Git Bash मध्ये `cp .env.production.example .env.production`; Windows Explorer मध्ये copy/rename चालेल). ती actual values ने भरा:

| Variable | अर्थ |
|---|---|
| OWNER_EMAIL | तुमचा Admin email |
| ADMIN_LOCK_PASSWORD | स्वतंत्र, मजबूत आणि नवीन Admin password (किमान 12 characters) |
| SITE_LOCK_PASSWORD | स्वतंत्र random secret; code च्या configuration साठी आवश्यक, वाचकांना विचारला जात नाही |
| LOCK_SESSION_KEY | किमान 32 random bytes, hex मध्ये |

Random hex secret तयार करण्यासाठी हा command दोन वेगवेगळ्या वेळा चालवू शकता:
```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

`REQUIRE_PASSWORDS=1` आणि `SITE_PASSWORD_DISABLED=1` ही public-reader आणि protected-admin settings आधीच wrangler.toml मध्ये आहेत. Production secret file Git मध्ये चढवू नका. `.gitignore` त्यासाठी तयार आहे.

```bash
npm run deploy:check
npm run deploy:first
```

Cloudflare कडून मिळालेल्या `workers.dev` URL वर public homepage उघडा. `/admin` वर Admin email आणि नवीन password वापरून प्रवेश करा. बातमी publish करून व PDF upload करून पडताळा. GitHub repo चा `wrangler.toml` खऱ्या D1 ID सह update करा:

```bash
git add wrangler.toml package-lock.json
git commit -m "Configure Cloudflare deployment"
git push
```

(जर npm install ने package-lock.json तयार केली नसेल तर त्या filename शिवाय git add करा.)

### 3. GitHub वर बदल होताच automatic deployment

Cloudflare dashboard > Workers & Pages > **loksakshi** (या नावाचा तयार केलेला Worker) > Settings > Builds > Connect.
GitHub authorization करा, `loksakshi` repo आणि `main` branch निवडा.

- Root directory: repository root (`/`)
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

पहिल्या CLI deployment मधील production secrets Worker च्या Settings > Variables and Secrets मध्ये जतन असावेत. Build environment मध्ये त्यांची plaintext प्रत ठेवण्याची गरज नाही. नवीन migrations असल्यास production deploy करण्यापूर्वी `npm run db:migrate:remote` चालवा. Repo push केल्यावर Cloudflare build व deploy करेल. Worker चे नाव config शी जुळले पाहिजे. Manual पुढील deploy साठी `npm run deploy`.

### 4. Custom domain (उदा. loksakshi.site)

स्वतःच्या मालकीचे domain खरेदी करून Cloudflare मध्ये zone active करा. Worker > Settings > Domains & Routes > Add > Custom Domain मध्ये ते जोडा. Cloudflare चे DNS/TLS prompts पूर्ण करा. Domain ownership सत्यापित झाल्यानंतर homepage व /admin दोन्ही तपासा.

## Local preview

```bash
npm run dev
```
http://127.0.0.1:4173 — temporary in-memory development-only preview; local test admin auto-enabled. Internet-facing server म्हणून वापरू नका.

Persistent-style Cloudflare local simulation साठी वास्तविक config पूर्ण करा, `.dev.vars.example` ची प्रत `.dev.vars` बनवा (unique local-only secrets द्या), मग `npm run db:migrate:local` आणि `npm run dev:cloudflare`.

## Important

- Real user data किंवा production secrets repo मध्ये ठेवू नका.
- `npm run build` produces `dist/server/index.js`; production code is built from the included source. GitHub repo मध्ये dist commit करण्याची आवश्यकता नाही.
- या portable package ची source build व functional tests तपासले आहेत. तुमच्या Cloudflare account वर actual deployment, secret configuration, domain आणि R2 billing तुम्ही पूर्ण कराल.
- Official references: https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github ; https://developers.cloudflare.com/workers/ci-cd/builds/ ; https://developers.cloudflare.com/workers/wrangler/configuration/ ; https://developers.cloudflare.com/workers/configuration/secrets/
