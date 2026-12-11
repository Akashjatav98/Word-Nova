# WordNova — Unlimited Word Search

## App & Play Store Identity

- **Game ID (Package Name / Bundle ID):** `com.wordnova.puzzle`
- **App Name (Play Store Title — 28/30 chars):** `WordNova: Word Search Puzzle`
- **Short Description (68/80 chars):** `Unlimited offline word search in 12 languages with daily challenges.`
- **Category:** Games → Word
- **Target Audience (Play Console):** `13–15, 16–17, 18+` (General audience 13+ — do not select under-13)
- **Content Rating:** IARC General / 13+
- **Target Android SDK:** API 35 (Android 15) · Min SDK: API 23
- **Store Icon (512×512 PNG):** `public/play-store-icon-512.png`

---

## Play Store Full Description (Copy & Paste)

Train your mind with **WordNova**, a fast, relaxing, and completely offline word search puzzle game built for players around the world.

Swipe smoothly across letters—horizontally, vertically, diagonally, or backwards—to uncover hidden words. Start with easy 7×7 grids and progress through unlimited levels up to challenging 12×12 boards.

**Key Features:**
• **Unlimited Levels:** Endless procedurally generated puzzles that grow more challenging as you advance.
• **12 Global Languages:** Play in English, हिन्दी (Hindi), Español, Français, Deutsch, Português, Italiano, Türkçe, Русский, 日本語, 한국어, and العربية. Mix app language and word language anytime.
• **Daily Challenge & Streaks:** A fresh puzzle every day with daily reminder notifications so you never miss a streak.
• **Relaxed Mode:** Play untimed at your own pace with zero pressure.
• **Smart Hints & Reveal:** Highlight a starting letter or reveal a full word whenever you get stuck.
• **Accessible & Customizable:** Light/Dark themes, 5 color palettes, high-contrast mode, large grid letters, sound effects, and haptic feedback.
• **100% Offline & Private:** Works anywhere without internet. No account required and zero personal data collected.

---

## Data Safety & Privacy Summary (For Play Console)

- **Data Collected:** None. WordNova does not collect, share, or upload any personal data. All levels, coins, streaks, and settings are stored locally on the user’s device.
- **Permissions Used:** `POST_NOTIFICATIONS` (optional, only if the user enables Daily Challenge reminders).

---

## Automated Android (`.aab` & `.apk`) & iOS Builds

Push this repository to GitHub (`main` branch) to run `.github/workflows/android-build.yml` and `.github/workflows/ios-build.yml` automatically.

### Required GitHub Secrets for Signed Play Store Release

1. Create upload keystore:
   ```bash
   keytool -genkey -v -keystore wordnova-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias wordnova
   ```
2. Encode to Base64:
   ```bash
   base64 -w 0 wordnova-upload.jks
   ```
3. Add under **GitHub → Settings → Secrets and variables → Actions**:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS` (`wordnova`)
   - `ANDROID_KEY_PASSWORD`
   - *(Optional auto-upload)* `PLAY_STORE_SERVICE_ACCOUNT_JSON`

4. Tag a release (`git tag v1.0.0 && git push origin v1.0.0`) or download **WordNova-v1.0.0-AAB** (`WordNova-v1.0.0-release.aab`) and **WordNova-v1.0.0-APK** (`WordNova-v1.0.0-release.apk`) directly from **Actions → Artifacts**.

### Local Build Commands

```bash
npm install
npm run build
npx cap sync
```
