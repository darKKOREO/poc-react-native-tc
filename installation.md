# Installation & Setup

Step-by-step instructions for getting this project (bare React Native CLI, `react-native-tvos`) running locally.

## Prerequisites

- **Node.js** 20+
- **Ruby + Bundler** (for CocoaPods, iOS only) — `gem install bundler` if you don't have it
- **Xcode 16.1+** and **macOS 14.5+** (iOS/tvOS)
- **Android Studio** with an Android SDK + at least one emulator (Android TV recommended, e.g. `Television_1080p`)
- **Watchman** (recommended for Metro file watching on macOS): `brew install watchman`

## 1. Install JS dependencies

```bash
npm install
```

## 2. iOS setup

Install Ruby gems (CocoaPods) and then the pods:

```bash
cd ios
bundle install
bundle exec pod install
cd ..
```

Re-run `bundle exec pod install` any time you add/remove a native dependency in `package.json`.

## 3. Android setup

Make sure `android/local.properties` points at your Android SDK, e.g.:

```properties
sdk.dir=/Users/<you>/Library/Android/sdk
```

Start an emulator (or plug in an Android TV device):

```bash
$ANDROID_HOME/emulator/emulator -avd Television_1080p
```

## 4. Run the app

**iOS (simulator):**

```bash
npm run ios
# or target a specific simulator:
npx react-native run-ios --simulator "iPhone 17"
```

**Android (emulator/device):**

```bash
npm run android
```

Both commands do a full native build + install, then start Metro automatically if it isn't already running.

### Android TV

Start an Android TV emulator in Android Studio, or from the command line:

```bash
$ANDROID_HOME/emulator/emulator -avd Television_1080p
adb devices
npm run android:tv
```

Build a debug APK that can be installed on an Android TV:

```bash
npm run android:tv:apk
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

The debug APK requires Metro:

```bash
npm start
adb reverse tcp:8081 tcp:8081
```

To test an installer that works without Metro, build the standalone APK:

```bash
npm run android:tv:standalone
adb install -r android/app/build/outputs/apk/standalone/app-standalone.apk
```

The standalone APK embeds `index.android.bundle` and is signed with the local
debug key for emulator/device testing. Do not upload it to Google Play.

The Android package supports both tablets and TV. Its manifest declares both
`LAUNCHER` and `LEANBACK_LAUNCHER`, does not require a touchscreen, and includes
the required 320×180 TV banner.

For a signed Play Store bundle, create an upload key and local signing file:

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore android/app/mytv-upload-key.jks \
  -alias mytv-upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

cp android/keystore.properties.example android/keystore.properties
```

Replace the placeholder passwords in `android/keystore.properties`, then build:

```bash
npm run android:tv:bundle
```

The signed bundle is written to:

```text
android/app/build/outputs/bundle/release/app-release.aab
```

## 5. Day-to-day development

After the first successful build, just start Metro and use Fast Refresh — no need to rebuild natively unless you add a native package or edit `ios/`/`android/`:

```bash
npm start
```

Then save any `.ts`/`.tsx` file and the app updates automatically.

## 6. Web build (Tizen / webOS)

```bash
bash src/platforms/web/build-web.sh
```

Output goes to `web-build/` — deploy with Tizen Studio or `ares-package`.

## Other commands

```bash
npm test          # run Jest tests
npm run format    # prettier --write .
npx tsc --noEmit  # TypeScript type check
```

## Troubleshooting

- **Port 8081 already in use**: kill the stale Metro process (`lsof -i :8081`, then `kill -9 <pid>`) and restart with `npm start`.
- **Duplicate `react-native` module errors**: `react-native` is aliased to `react-native-tvos`, which bundles its own internal copy of plain `react-native`. `metro.config.js` already forces all `react-native` imports to resolve to the top-level `node_modules/react-native` — don't remove this override.
- **iOS build fails with disk space errors**: clear `~/Library/Developer/Xcode/DerivedData` and `ios/build/`.
- **Android build fails with disk space errors**: clear `~/.gradle/caches` and `android/app/build/`.
