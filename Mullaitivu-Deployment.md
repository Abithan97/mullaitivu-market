# Mullaitivu Market | Cloud deployment on a Mac

Use this guide with **Mullaitivu-Cloud-Sarvam.zip**. The original local version can stay in its own folder. This walkthrough starts with an empty Atlas database. Your Mac’s Docker accounts, listings, CMS changes and uploaded photos stay on your Mac. For a demo, recreate a few test records and upload your photos again. Back up and plan a separate migration before moving real data. Merge any source changes you made after receiving the previous ZIP.

## Upgrading an existing cloud installation

If you already installed the earlier cloud project, use the Sarvam patch in that project or merge the changed files. Keep all database, storage, JWT and CMS settings. No new packages are required. Skip the fresh installation steps below. Stop the dev server, remove the old HF_TOKEN entry and set SARVAM_API_KEY in server/.env. Retain one VOICE_DAILY_LIMIT entry. Run `npm test` and `npm run dev`, then test as a producer using step 9. For Render, push your source changes, add the new variable to the marketplace service, remove HF_TOKEN and rebuild that service. Keep secrets out of Git.

## Where each part runs

| Service | Purpose | What to create |
|---|---|---|
| [MongoDB Atlas](https://cloud.mongodb.com/) | Accounts, listings, messages, CMS settings, file references and voice request counts | One cluster and one shared database |
| [Supabase](https://supabase.com/dashboard) | Product photos and Payload uploads | One dedicated project and a private bucket |
| [Sarvam AI](https://indus.sarvam.ai/) | Hosted Tamil transcription with Saaras V4 | One private API key if using voice |
| [GitHub](https://github.com/new) | Source code | One repository |
| [Render](https://dashboard.render.com/) | Public website with Express API, plus Payload CMS | Two Node web services |

**Cost check.** Atlas M0 and Supabase Free are suitable starting points for a small demo. Supabase Free includes 1 GB of file storage and may pause after a week of inactivity. Render Free services sleep after 15 minutes idle and share 750 monthly instance hours per workspace. Two continuously running services would exceed that allowance. Allow time for both to start before a demonstration. If the CMS runs out of memory or availability is important, review paid plans. Sarvam API usage consumes credits. Check your balance and pricing before testing. Leave voice disabled to avoid inference charges. You can still type Tamil and auto-fill the form.

## 1. Prepare a clean folder

Stop your previous dev server with Control+C. Extract the new ZIP somewhere separate. Open the folder containing **client**, **server**, **cms**, **scripts** and **package.json** in VS Code. Open Terminal → New Terminal.

```bash
nvm use 24.24.0
node -v
npm run setup
npm test
```

If nvm cannot find the version, run `nvm install 24.24.0`. Run setup once for this new folder because the packages changed. Wait for “Environment files ready”. Interrupting installation can leave Next.js incomplete. If it seems slow, open a second terminal and check the latest npm log. Avoid running two installs together. The cloud version uses Atlas directly and needs no Docker service.

## 2. Create MongoDB Atlas

1. In Atlas create a project, then a **Free / M0** cluster. Choose Singapore if available or a region near both Render services. Skip the sample dataset.
2. Under **Database Access**, create a database user such as `market_app`. Grant the built-in `readWrite` role on just `mullaitivu_market` using specific privileges. Use a strong unique password. The cluster login differs from your Atlas website login.
3. In **Network Access → IP Access List**, add your current public IP. A temporary entry is useful for setup. Avoid opening access to the entire internet.
4. Select **Connect → Drivers → Node.js** and copy the generated URI. Replace the username and password placeholders. Percent-encode reserved characters in the credentials. Keep the exact cluster hostname and query parameters Atlas supplies. Insert `mullaitivu_market` after the slash before the question mark.

```text
mongodb+srv://market_app:ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/mullaitivu_market?retryWrites=true&w=majority
```

Both applications must use the same complete URI. Atlas creates the database when data is written.

## 3. Create image storage

1. In Supabase create a dedicated project for this marketplace. Only its Storage service is used here.
2. Under **Storage → Files**, create a bucket named `market-media`. Keep it **private**. Optionally set a 5 MB limit and allow JPEG, PNG and WebP.
3. Find **Storage → Settings → S3 Configuration**. Enable the S3 connection if prompted. Copy the exact endpoint and region. Under **S3 Access Keys**, create a key pair and save its access key ID and secret access key in your password manager.
4. Use those S3 credentials in both backends. Supabase S3 keys bypass storage policies across the project. Never put them in React, a VITE variable, GitHub or a screenshot. No AWS account, public bucket or Supabase database connection is needed.

The services create `listings/` and `cms/` when the first images are uploaded. The app publicly serves listing and editorial photos through its own routes. Use public-facing photos only. The default website images remain bundled in `client/public/images`. Periodically review unused listing objects after replacing or deleting photos. Removing a listing does not delete its stored file.

## 4. Choose whether to enable hosted Tamil voice

1. Check your account balance and [Sarvam API pricing](https://docs.sarvam.ai/api/getting-started/pricing). Omit the API key to use manual Tamil entry only.
2. Create a dedicated API key in the [Sarvam dashboard](https://indus.sarvam.ai/). Store the key only in `server/.env` and the marketplace service on Render. Never expose it through VITE variables or client code.
3. Set `VOICE_DAILY_LIMIT=10` for an initial trial. This caps shared attempts per UTC day, including failed requests. The default is 30 if omitted. The limit only affects this app. It cannot limit total spending on your Sarvam account.

After consent, the browser sends up to 20 seconds of audio to the producer-only Express route `POST /api/voice`. The server creates an in-memory WAV file and calls `https://api.sarvam.ai/speech-to-text` with `saaras:v4`, `transcribe`, language `ta-IN` and a short list of local terms. Edit the keyterms in `server/src/services/voice.js` to change vocabulary hints. They can influence recognition and do not add new product categories. Test your own dialect before relying on suggestions.

Sarvam processes the audio externally. Check its data policies before using customer recordings. The app does not store audio. Saved listing descriptions are public. Translate separately sends descriptions to MyMemory. No model download or new dependency is needed.

## 5. Configure the local copy and secure Payload

Open the two hidden files created by setup. In VS Code use Command+P and type the filename. **Replace existing entries** and add missing ones. Keep each key once. Substitute your own values for all uppercase examples.

Use this block in **both** `server/.env` and `cms/.env`.

```dotenv
MONGO_URI=mongodb+srv://market_app:ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/mullaitivu_market?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
S3_BUCKET=market-media
S3_REGION=YOUR_SUPABASE_REGION
S3_ENDPOINT=https://YOUR_PROJECT_REF.storage.supabase.co/storage/v1/s3
S3_ACCESS_KEY_ID=YOUR_S3_ACCESS_KEY
S3_SECRET_ACCESS_KEY=YOUR_S3_SECRET
```

Keep the automatically generated **JWT_SECRET** and `PORT=5001` in **server/.env**. Set `VOICE_DAILY_LIMIT=10` there. Add `SARVAM_API_KEY=YOUR_PRIVATE_KEY` there only if enabling voice. Keep the separate generated **PAYLOAD_SECRET** in **cms/.env**. Store both generated secrets securely for Render. If a secret is missing, generate each independently with `openssl rand -hex 48`.

```bash
npm run check:cloud
npm run dev
```

The first command checks local values without displaying secrets. It cannot test passwords, network access or account credit.

1. **Before exposing Payload publicly**, open [local admin](http://localhost:3000/admin) and create the first administrator using your own email and a unique password. With this Atlas URI the account is created in the cloud database. Confirm the `admins` collection appears in Atlas. If another administrator unexpectedly exists, verify the database before proceeding.
2. Under **Media**, upload a test photo with alt text. Under **Website content → Home**, select it as the hero image, edit the English headline and save. Choose Tamil and Sinhala separately for translated content.
3. Visit [local marketplace](http://localhost:5173), confirm the change, register a producer and add a listing with another photo. Confirm both folders in Supabase contain images. Check [API health](http://localhost:5001/api/health).
4. Test the voice instructions in step 9 if enabled. Stop with Control+C. Do not run the seed script against Atlas. It deletes data.

## 6. Put the source on GitHub

Create an empty repository named `mullaitivu-market-cloud`. Leave the README, licence and .gitignore options unchecked. Start private unless your submission requires public access. In your extracted project root run the following.

```bash
git init
git add .
git status --short
git check-ignore server/.env cms/.env
```

The last command should print both private filenames. Neither may appear as staged in the status list. The included `server/.env.example` contains placeholders and can be committed. Check for real keys, private photos, database exports and credentials before pushing. Replace YOUR_USERNAME below. Use GitHub Desktop if you prefer signing in through its interface.

```bash
git commit -m "Deploy Mullaitivu Market with Payload and hosted Tamil voice"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mullaitivu-market-cloud.git
git push -u origin main
```

## 7. Deploy Payload, then the public marketplace

In the [Render dashboard](https://dashboard.render.com/), choose **New → Web Service**. Connect your GitHub repository and use branch `main`. Create each service separately. Pick Node and the same available region for both. Use the address Render actually assigns each service. Names below are examples.

| Setting | First service | Second service |
|---|---|---|
| Name | mm-editor | mm-market |
| Root directory | `cms` | Leave blank |
| Build command | `npm ci --include=dev && npm run build` | `npm run build:market` |
| Start command | `npm start` | `npm start` |
| Health check path | Leave default | `/api/health` |
| Role | Payload and Next.js | Express API and compiled Vite website |

Use **Environment** in each service to enter values before deploying. Paste each value without surrounding quotes. Omit PORT because Render supplies it. The two services use the same database and storage configuration.

| Variable | mm-editor | mm-market |
|---|---|---|
| NODE_VERSION | 24.24.0 | 24.24.0 |
| MONGO_URI | Atlas URI | Same Atlas URI |
| S3_BUCKET | market-media | market-media |
| S3_REGION | Supabase region | Same |
| S3_ENDPOINT | Supabase S3 endpoint | Same |
| S3_ACCESS_KEY_ID | S3 ID | Same |
| S3_SECRET_ACCESS_KEY | S3 secret | Same |
| CLIENT_URL | Final marketplace origin | Final marketplace origin |
| PAYLOAD_SECRET | From cms/.env | Omit |
| JWT_SECRET | Omit | From server/.env |
| VITE_CMS_URL | Omit | Actual editor origin, e.g. https://mm-editor.onrender.com |
| SARVAM_API_KEY | Omit | Optional private key |
| VOICE_DAILY_LIMIT | Omit | 10 for initial testing |

1. Create **mm-editor** first. Use `http://localhost:5173` temporarily for CLIENT_URL if the public site address is unknown. Copy the assigned HTTPS origin when available.
2. **Allow Render to access Atlas.** In the service, select **Connect → Outbound** and copy all the IP ranges. In Atlas **Network Access → IP Access List**, add each missing range including its slash and prefix length. Wait for the changes to take effect. If the first deploy timed out, use **Manual Deploy → Deploy latest commit**. Render ranges can be shared with other customers, so keep database credentials private and restricted.
3. Open the editor address followed by `/admin`. Log in with the administrator from step 5. If it asks to create the first user, take the service offline and verify the URI and database before proceeding.
4. Create **mm-market**. Copy the editor’s actual HTTPS origin into VITE_CMS_URL before building. Omit `/admin` and the trailing slash. Use the same temporary CLIENT_URL if needed. Check this service’s outbound ranges and add any missing ranges in Atlas.
5. Copy the assigned marketplace HTTPS origin. Set **CLIENT_URL on both Render services** to this exact value, e.g. `https://mm-market.onrender.com`. Save and redeploy both. Leave the local .env files set to localhost. Changing VITE_CMS_URL requires a new marketplace build.
6. Once testing is complete, remove the Mac’s temporary IP entry in Atlas if you no longer need it. Add your current IP again to run locally against Atlas.

## 8. Verify the public URLs

Use the assigned origins in place of these examples. Test in a private browser window and on a phone using mobile data.

| Open | Expected result |
|---|---|
| https://mm-market.onrender.com/api/health | {"ok":true} |
| https://mm-market.onrender.com | Public home page with the headline and photo you saved |
| https://mm-editor.onrender.com/admin | Payload login |
| https://mm-editor.onrender.com/api/globals/site?locale=en&depth=1 | Public page content as JSON |

Change the English headline in Payload, save and refresh the public site. Verify English, Tamil and Sinhala on Login and Register. Publish a listing with a new image, then use a second browser profile as a buyer to request stock. Check that the producer receives it. Redeploy both services and confirm both photos still load. Share the **public marketplace URL** with evaluators. Keep admin credentials private.

## 9. Verify Tamil voice

Sign in as a producer. In Chrome on HTTPS or localhost, select **Add listing → Speak in Tamil**. Read the notice, accept it and allow microphone access. Say one product and its unit price.

> இறால் ஐம்பது கிலோ. ஒரு கிலோ ஆயிரத்து ஐநூறு ரூபாய்.

Select **Stop & transcribe**. With that exact text the expected draft is prawns, 50 kg and LKR 1,500 per kg. Correct the transcript if needed, choose **Apply to form**, review all fields, add an image and publish manually. Test local accents and background noise before a demo. Use **Type or paste Tamil** if the service is unavailable.

## If a check fails

| Symptom | Action |
|---|---|
| Atlas connection timeout | Check the cluster is running, both services’ outbound ranges, your current IP for local testing and the Atlas hostname. |
| Authentication failed | Verify the database user, percent-encoded password, URI database name and permissions. |
| CMS changes missing | Confirm CLIENT_URL on both services and rebuild the marketplace with the correct VITE_CMS_URL. The site shows bundled defaults if the CMS is asleep or unreachable. |
| Photo upload fails | Check all five S3 values on both services. Use a small JPEG, PNG or WebP under 5 MB. Confirm the project is active. |
| No microphone prompt | Check producer login, HTTPS, browser permission, SARVAM_API_KEY and a positive VOICE_DAILY_LIMIT. |
| Voice unavailable | Check marketplace logs for “Sarvam status”. For 401/403 check the API key, for 402 check billing, for 429 check limits. A local daily limit also returns 429. For 422 try clearer Tamil. A provider outage or unsupported route can give 502. |
| CMS killed during build or start | Check Render logs and memory use. Consider a larger instance if the logs confirm an out-of-memory failure. |
| CMS login recovery emails missing | Configure a real Payload mail adapter before relying on email recovery. The default can write email contents to logs. Restrict log access. |

This is a demo deployment plan. Before accepting real customer information, set up backups, email delivery, abuse controls, privacy notices, account moderation and a data retention policy. Recheck package advisories and review the Payload dependency overrides described in README.md.

## Official references

- [Atlas cluster creation](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) and [network access](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [Supabase S3 credentials](https://supabase.com/docs/guides/storage/s3/authentication), [plans](https://supabase.com/pricing) and [Payload storage adapters](https://payloadcms.com/docs/upload/storage-adapters)
- [Sarvam speech to text](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) and [API pricing](https://docs.sarvam.ai/api/getting-started/pricing)
- [Render web services](https://render.com/docs/web-services), [outbound addresses](https://render.com/docs/outbound-ip-addresses) and [free service limits](https://render.com/docs/free)

