# Google Auth Setup

This app now uses Firebase Authentication for:

- email sign up
- email login
- Google sign in / sign up

## 1. Create a Firebase project

In Firebase Console:

1. Create or open your project.
2. Add a Web app.
3. Copy the Firebase config values into a local `.env` file using `.env.example`.

## 2. Enable Firebase Authentication

In Firebase Console:

1. Open `Authentication`.
2. Open `Sign-in method`.
3. Enable `Email/Password`.
4. Enable `Google`.

## 3. Add authorized domains

For local web testing, add your dev domain in Firebase Authentication settings.

Examples:

- `localhost`
- `127.0.0.1`

Firebase notes that newer projects may not include `localhost` automatically, so add it manually when needed.

## 4. Run the app

```powershell
npm.cmd run dev
```

## 5. Android note

This project now shows the auth UI in Android too, but production-grade Google sign-in for Android usually also needs Firebase Android app setup, including:

- adding an Android app in Firebase
- package name `com.bharattok.app`
- `google-services.json`
- SHA certificate fingerprints for Google sign-in

The current implementation is ready for Firebase web auth configuration and app-side UI wiring. If you want, the next step can be native Android Google sign-in setup as well.
