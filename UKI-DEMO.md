# Uki Task 01 · Demonstration notes

## What to show

Start with the problem hypothesis. A producer may have perishable stock before a buyer knows it is available. A buyer may need to compare quantity and collection location across languages. Validate these claims through actual interviews before presenting them as findings.

Use two separate browser profiles so a producer and buyer can stay signed in. Use your own test accounts and a permitted photo. Clearly label demonstration listings. Do not show phone numbers, credentials, tokens or private messages in the recording.

| Video time | Suggested material |
|---|---|
| 0:00–0:35 | Introduce the problem and the two customer groups. |
| 0:35–1:15 | Show your competitor comparison, three genuine customer findings and what you changed. |
| 1:15–1:50 | Show the business model, proposed price and how you would recruit the first users. Distinguish assumptions from evidence. |
| 1:50–2:55 | On the deployed site, register a producer, enter “Fresh prawns 10kg”, apply the suggested category, add a Tamil description, review the translation and publish. |
| 2:55–3:40 | As a buyer, filter by seafood, request 3 kg, then accept the request as the producer. Explain how price and collection are agreed. |
| 3:40–4:10 | Show a saved homepage change in Payload and feature the listing. Refresh the public site. |
| 4:10–5:00 | Explain the model, show a failed or ambiguous example, describe AI-assisted development and verification, and discuss limitations. |

## Explain the AI

Tamil titles use the longest matching name or alias in the Payload dictionary. Separate matched products require manual review. The English and Sinhala category classifier in client/src/category.js uses one-nearest-neighbour classification with hand-labelled names and aliases. For each word in the title, the model builds a set of consecutive two-character sequences including word boundaries. It compares these binary features with each example using cosine similarity. It retains the best match per category. It abstains below 0.66 similarity or when the top two categories differ by less than 0.08. These are heuristic thresholds, not calibrated probabilities. The seller decides whether to apply the suggested product and department.

Try “Garden tomatos”, “புதிய மீன்”, “නැවුම් කෙසෙල්” and “Prawns and bananas”. The last one should give no suggestion. Some synonyms, short words and misspellings will fail. The included tests are smoke tests. To measure accuracy, collect independent labelled titles with permission, keep them out of training and report correct, incorrect and abstained counts per language.

MyMemory is a separate third-party translation service which may return translation-memory matches. Do not describe it as a neural network you trained. Show a manual correction and keep the original Tamil description.

## Evidence to retain

- Save the original Vite error and corrected i18n folder, image generation prompts, design revisions, implementation notes, test results and any corrections you make yourself. These are examples of AI-assisted development. Record your own genuine research and planning work separately.
- Run npm test and npm run build. Record the output. Check that ordinary buyers cannot access admin-only records, hidden listings stop accepting requests, and language selection preserves the public layout.
- Interview at least three potential customers. With permission, record anonymised role, date, current workflow, last real purchase or sale, concrete difficulty, reaction to the prototype, pricing feedback and the change you made. Avoid leading questions. Do not present generated examples as interviews.
- Compare existing channels on reach, freshness of availability, language, fees and fulfilment. Cite dated sources. A possible revenue experiment is an optional monthly supplier subscription for promoted listings. Validate willingness to pay before setting prices. Payments are outside this prototype.

## Before submission

The recruitment brief requires an accessible deployment URL, GitHub repository, project PDF, slide PDF, a five-minute video with the deployed demo, and a separate five-day curriculum. This code package is the website portion. Check every link in a private browser. Keep customer identities and administrator access private.

## Voice demo option

Before recording, check microphone permission and complete a trial run on the same browser and origin. In the listing segment speak a short Tamil sentence, show the editable transcript, check the unit price and apply it. Describe the distinction between Sarvam Saaras V4 speech recognition, Tamil phrase matching, similarity-based category prediction and rule-based number extraction. Correct errors openly. The sample audio used in development was synthetic and is not customer validation.
