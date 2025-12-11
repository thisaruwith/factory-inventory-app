# Factory Inventory App

A modern inventory management app built with React Native, Expo, React Native Paper, SQLite, and Supabase.

## Features
- Modern UI with React Native Paper
- Dashboard with analytics and charts
- Barcode scanning and camera integration
- Local data storage (SQLite)
- Cloud sync with Supabase
- Multi-screen navigation
- Notifications for expiring items

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18 or newer recommended)
- **npm** (comes with Node.js)
- **Expo CLI** (install globally: `npm install -g expo-cli`)
- **Git** (for cloning the repository)
- **Android Studio** or **Xcode** (for running on emulator/simulator, optional)

### 2. Clone the Repository
```sh
git clone https://github.com/*/FactoryInventoryApp.git
cd FactoryInventoryApp
```

### 3. Install Dependencies
```sh
npm install
```

### 4. Start the App
```sh
# Start Expo development server
npx expo start
```
- Use the QR code in Expo Go app (Android/iOS) or run on an emulator/simulator.

### 5. Configure Supabase (Optional)
- Update `src/config/supabaseClient.js` with your Supabase URL and API key if you want to use your own backend.

### 6. Database
- The app uses SQLite for local storage. No setup needed—tables are created automatically on first run.

### 7. Permissions
- The app will request camera permissions for barcode scanning and item photos.
- Grant permissions when prompted.

---

## Common Commands
- `npx expo start` — Start the development server
- `npx expo run:android` — Run on Android emulator/device
- `npx expo run:ios` — Run on iOS simulator/device (Mac only)
- `npm install <package>` — Add a new dependency

---

## Troubleshooting
- If you see errors about missing packages, run `npm install` again.
- For device/emulator issues, restart Expo Go or your emulator.
- For Supabase errors, check your API keys and network connection.

---

## Contributing
Pull requests are welcome! For major changes, please open an issue first.

---

## License
MIT
