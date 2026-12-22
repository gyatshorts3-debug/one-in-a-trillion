# One in a Trillion

A one-off daily-climb trivia game for LickyT's stream. 11 prompts, 35 seconds each, rarer answers climb higher toward $34 trillion. Static site: Vite + plain JavaScript, no server.

## Run it locally

```
npm install
npm run dev
```

## Deploy on Vercel (through GitHub)

1. Create a new empty repository on GitHub and push this folder to it:
   ```
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. On vercel.com, choose **Add New → Project**, then import that repository.
3. Vercel detects Vite. Leave the defaults: build command `npm run build`, output directory `dist`.
4. Press **Deploy**. Every push to `main` redeploys.

## Notes

- Answers live scrambled in `src/bank.js`, so they don't show up in the page source. `scripts/build_bank.py` rebuilds it from `question-bank.json`.
- `npm test` checks every answer and alias against the matcher and plays three sample runs.
- Esc opens the menu (volume, reduced motion, restart).
- All music and sound effects are generated in the browser. The only recording is `public/scream.mp3`, from LickyT's own clip.
