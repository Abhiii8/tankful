# Tankful

Fuel expense, mileage & odometer tracker built with **Expo (React Native)**, **Expo Router NativeTabs**, and a **cPanel PHP + MySQL** sync backend.

## Features
- Multi-vehicle tracking (`Petrol`, `Diesel`, `CNG`, `LPG`, `Electric`) with fuel-specific accent themes
- Animated semi-circular mileage gauge, best/lowest/latest stats, and odometer readout
- 3-way auto-calculated fill-up form (`Fuel filled`, `Price`, `Total paid`), quick ₹ amount chips, and **Remaining range** tracking
- Trip cost estimator on Home
- Weekly, Monthly, Yearly & All-time reports with spend/mileage charts, price trend line, and top fuel stations
- CSV Export & Import + sample data generator
- Automatic cPanel MySQL sync with local `AsyncStorage` offline cache

## Run in Expo Go (iPhone & Android)
```bash
npm install
npx expo start
```
Scan the QR code with **iPhone Camera** or **Expo Go** on Android.

## Cloud Updates & Builds (EAS)
- **Expo Go (iOS & Android):**
  ```bash
  npx eas-cli@latest update --branch production --environment production --message "Update"
  ```
- **Android APK Build:**
  ```bash
  npx eas-cli@latest build -p android --profile preview
  ```
- **iOS Build (requires Apple Developer account):**
  ```bash
  npx eas-cli@latest build -p ios --profile preview
  ```

## cPanel PHP + MySQL Backend (`server/`)
1. Import `server/schema.sql` into your MySQL database (`loadmarx_Tankful`).
2. Upload `server/api.php` and a `server/config.php` with your DB credentials (`$DB_HOST`, `$DB_NAME`, `$DB_USER`, `$DB_PASS`).
