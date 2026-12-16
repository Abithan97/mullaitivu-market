# Tamil product dictionary

## Update an existing Mullaitivu-Cloud-Sarvam installation

Keep the existing project and database. Save your changes or back up the folder first. Extract Mullaitivu-Tamil-Dictionary.zip in Downloads. Stop the running project with Control+C. Open the original project root in Cursor and run the following.

```sh
git apply --check "$HOME/Downloads/Mullaitivu-Tamil-Dictionary/Tamil-Dictionary.patch" &&
git apply "$HOME/Downloads/Mullaitivu-Tamil-Dictionary/Tamil-Dictionary.patch" &&
npm test && npm run dev
```

If you extracted the folder elsewhere, replace the path with the actual location. If Git reports a conflict, leave your edits in place and compare the named files with the project folder in the ZIP. The patch only targets the Sarvam version and needs no new packages. It does not replace your .env files, database, uploads, chat script or package manifests. The project folder is a complete alternative source copy based on the original Sarvam ZIP. Use one installation method. Existing deployments should publish both the CMS and the marketplace from the same revision.

## Add products and aliases

1. Open http://localhost:3000/admin and sign in as a Payload administrator. Choose Tamil dictionary under Globals.
2. Expand an existing product to add aliases, or choose Add Product. Use a short Tamil name such as சூரை மீன் and comma-separated alternatives such as சூரை, சூரைமீன், சூரை மீன்கள். The name is the title a producer sees. Do not repeat it among the alternatives.
3. Choose Seafood or Agriculture. Enter an English category such as tuna. Use an existing category where possible to keep reports and pricing consistent.
4. Select the Sarvam checkbox to include the main name in future speech requests. The extra hints field is for units, locations and other vocabulary. Use only public terms. All products and aliases are available to signed-in producers. Sarvam receives the selected names and extra hints, even when the producer talks about a different product.
5. Save and refresh the listing form. Your changes use the shared MongoDB database. The app uses bundled defaults before the first save and if it cannot fetch the latest dictionary. Existing listings are unchanged.

The starting list contains 109 names and 202 aliases. Review names and categories with local sellers. The CSV in this download is a reference copy. Future changes should be made in Payload. No CSV import is required.

Sarvam accepts at most 50 distinct speech hints per request, each at most 64 characters. The defaults use 44 product names and 4 extra hints, leaving two slots. If the list is full, uncheck a product to make space. Unchecked products still match transcripts. A speech hint can influence spelling and does not train the model. See [Sarvam keyterms](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/how-to/keyterms).

## Test without spending credits

Sign in as a producer at http://localhost:5173/new and choose Type or paste Tamil. Paste the following sentence.

> சூரை மீன் 300 கிலோ, ஒரு கிலோ 800 ரூபாய்.

Check that the preview shows சூரை மீன், Seafood, tuna, 300 kg and 800 LKR per kg. Select Apply to form. The price is the unit price. Review everything before publishing. Try the same sentence by microphone to check actual speech recognition.

The matcher prefers the longest Tamil name or alias at each word position. If two different products match, it leaves the title for manual review. Use one listing per product. Exact Tamil spellings and aliases determine the Tamil match, so add recurring transcription variants in Payload. The original English and Sinhala similarity suggestions remain available.
