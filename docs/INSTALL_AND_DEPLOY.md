# Install and deploy

## Run locally

You need Node.js 22.13 or newer and pnpm 10.

```bash
pnpm install
pnpm --filter @workspace/raahi-mobile exec expo start
```

Open it in Expo Go or an emulator. Run every check with `pnpm run typecheck`, `pnpm run validate:data`, and the test commands in the [README](../README.md).

To run the server with the tutor switched off:

```bash
pnpm --filter @workspace/api-server build
PORT=8080 pnpm --filter @workspace/api-server start
```

## Build for Android

The build settings are in `artifacts/raahi-mobile/eas.json`. They have not been used yet. You need a free [Expo](https://expo.dev) account. Run these from `artifacts/raahi-mobile`:

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview      # APK to test on a phone
npx eas-cli build --platform android --profile production   # bundle for the Play Store
```

- The package name is `com.raahi.mobile`. **It can never change after the first upload**, so confirm it first.
- Raise `android.versionCode` in `app.json` for every upload.
- Let EAS create the signing key, and keep your Expo account safe.
- React Native 0.88 targets Android API level 36.

## Publish on Google Play

1. `node scripts/validate-data.js --release` must pass. It fails today because no question is verified.
2. Open a [developer account](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en). It costs US$25 once and checks your identity and an Android phone.
3. Host a privacy policy on a public web page. The text in the app is not enough.
4. Fill in the data safety form. Without the tutor, no data leaves the phone. With it, questions are sent to your server and to Anthropic.
5. Prepare the listing with real screenshots. Say that Raahi is not official, and link the official sources.
6. Upload the bundle to internal testing. New personal accounts must then run a closed test with at least 12 testers for 14 days.
7. Apply for production access.

To switch on the tutor, follow [AI_TUTOR.md](AI_TUTOR.md#going-live).
