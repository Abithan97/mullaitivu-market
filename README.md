# Mullaitivu Market

A business-to-business marketplace for fishers, farmers and commercial buyers in Sri Lanka. Producers list stock, buyers request quantities, and both parties arrange terms directly. No payments are taken. See [UKI-DEMO.md](UKI-DEMO.md) for a presentation walkthrough and evidence checklist.

## Deploy with hosted voice

Start with [Mullaitivu-Deployment.md](Mullaitivu-Deployment.md) for Atlas, Supabase Storage, Sarvam Saaras V4 and Render. Use a fresh directory. Both the server and the CMS have new dependencies. The following local-only instructions are for development with Docker.

## Run on a Mac

Use Node.js 24.24.0 LTS, npm and MongoDB. Payload 3.96.0 requires ^22.23.5, ^24.22.3 or >=26.13.1. Node 22.11.0 is too old. With nvm run `nvm install 24` then `nvm use 24`. Otherwise install the 24.x LTS macOS package from https://nodejs.org/en/download and open a new terminal. Check `node -v` in the same terminal. If Conda selects an older Node, check `which -a node` and run `conda deactivate` before selecting Node again. Open the extracted folder in VS Code. Run the commands from the folder containing client, server and cms.

1. Stop any older copies of the marketplace. To keep your existing database, copy your original server/.env to the same location in this project **before setup** and copy the contents of server/uploads for existing listing photos. Keep PORT=5001 and CLIENT_URL=http://localhost:5173. Back up your database before pairing it with Payload. For an isolated demo, use a separate empty database.
2. Start MongoDB. If you already have a local instance or Atlas connection, use it. Otherwise start Docker Desktop and run `docker compose up -d`.
3. Run these commands from the project root.

```bash
npm run setup
npm run dev
```

Setup installs dependencies for each service and creates missing private environment files. Existing files are preserved. New local installations use mongodb://127.0.0.1:27017/mullaitivu_market. When changing databases later, set the same MONGO_URI including database name in server/.env and cms/.env. Use different random secrets for JWT_SECRET and PAYLOAD_SECRET.

| Service | Address |
|---|---|
| Public site | http://localhost:5173 |
| Marketplace API health | http://localhost:5001/api/health |
| Payload editor | http://localhost:3000/admin |

The first admin page can take time to compile. Create the first administrator using your own email and a unique password. The marketplace login is separate. Stop all local services with Ctrl+C. The older seed command deletes users and listings. Do not run it on a database containing real information.

## Edit the site

- **Website content** contains Home, About, How it works and Help tabs. Choose a locale, enter copy and Save. Refresh the public page. Empty text fields fall back to the built-in translation. An empty FAQ list uses the three default questions. Public content is visible immediately.
- **Media** accepts JPEG, PNG and WebP up to 5 MB. Upload an image, enter its description, then select it in Website content. The default editorial images live in client/public/images. Use a wide image for the hero. Images apply across languages. Only upload public images you have permission to use.
- **Listings** shows the same MongoDB listings used by Express. Select a record to feature it or hide it. Hiding blocks new requests and removes public visibility. Existing requests remain in the two parties' dashboards. Producers retain control of their own listing details. Feature applies to active inventory only.
- **Messages** receives the Contact form. Reply outside the site using the email provided and mark resolved. There is no automatic email reply.
- **Admins** controls staff access. All administrators have full editorial privileges. Keep that access private. The staff portal does not expose marketplace passwords.
- The site has local copy if the CMS is unavailable. If changes do not appear check the locale, matching databases, CLIENT_URL and browser access to the Payload service.

## Verification

```bash
npm test
npm run build
```

Run setup first. The test command runs the server and category tests. The build command compiles the React website and Next.js admin application. See UKI-DEMO.md for manual checks. Source modules are in client/src, server/src and cms/payload.config.ts. A frontend-only static host cannot run the API and CMS.

## Scope and limitations

- The navigation and public information pages support English, Tamil and Sinhala. Some account and producer controls remain in English. Native speakers should review the copy before launch.
- Category suggestions run in the browser and work offline once loaded. They cover a small vocabulary. The demo price range is a fixed lookup, not an AI forecast. Quality is self-reported.
- Clicking Translate sends a description to [MyMemory](https://mymemory.translated.net/doc/usagelimits.php). Avoid personal details. The free anonymous quota is shared through the backend. Up to 3,000 UTF-8 bytes are split into chunks of at most 500 bytes at word boundaries. Successful translations are cached in memory for up to one hour. Review all output. Manual input works when the provider is unavailable.
- Order requests share contact details between the two parties. No payment processing, delivery tracking or stock reservation is included. Use consenting test accounts for a demo. Configure data retention, backups, mail, moderation and storage before a real launch.

## Dependency update

Tested with Node 24.24.0. This update upgrades Multer, Nodemailer, Mongoose, React Router, Vite and the React plugin. Payload remains at 3.96.0. Its MongoDB adapter normally pins Mongoose 8.24.13. The CMS explicitly overrides it to 9.13.6 and also overrides DOMPurify to avoid advisories in the pinned versions. CMS updates may still print a deprecation warning for the old Mongoose option. Retest admin login, media, moderation and database writes before deployment or a Payload upgrade. Review overrides when upstream releases compatible patches.

## Tamil voice entry

Set SARVAM_API_KEY only in server/.env or the marketplace server settings to enable hosted transcription. Without a key you can type or paste Tamil. Follow the deployment guide for provider pricing and configuration.

Sign in as a producer, open Add listing or Edit listing, and select Speak in Tamil. Use Chrome at localhost or on HTTPS. Allow microphone access. Say one product, quantity and unit price in a quiet room. For example, “இறால் ஐம்பது கிலோ. ஒரு கிலோ ஆயிரத்து ஐநூறு ரூபாய்.” Stop within 20 seconds. Watch the progress indicator. Correct the transcript, review the proposed fields, and select Apply to form. A dash means no new value. Review every field, particularly the quantity, unit price, product spelling and previous translations. Publish or save manually. The typing option uses the same parser without speech recognition.

After consent, Express forwards a short recording to Sarvam AI for Tamil transcription with saaras:v4. The application does not persist the recording. The Tamil description becomes public when saved. Clicking Translate sends that description to MyMemory.

The category suggestion uses the existing nearest-neighbour classifier. Quantity and price extraction uses limited Tamil number and unit rules. Recognition can make errors, especially with background noise, dialects, mixed units or multiple products. The built-in checks are examples and do not measure accuracy across speakers. Test with consenting local speakers. If the service is unavailable, use manual entry. Run npm test for the category, parser and server tests.
