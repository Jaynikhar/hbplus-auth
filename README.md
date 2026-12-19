# HB Plus Auth: Google Login with Domain Restriction

A cross-platform app built with **React Native (Expo)** and **React Native for Web**. One codebase runs on mobile and in the browser. Users sign in with Google, and only emails from the allowed domain (`@hbplus.fit`) get access.

**Live demo:** https://https://hbplus-auth-mail.netlify.ap
**Repository:** https://github.com/Jaynikhar/hbplus-auth/edit/main/README.md
---

## Features

- Google Sign-In (OAuth 2.0) through Firebase Authentication
- Email domain validation (only `@hbplus.fit` is allowed)
- Error message for other domains: *"Access restricted. Please login using your official domain email."*
- Protected Dashboard (no access without login, including by direct URL)
- Logout
- Loading states during authentication and logout
- Error handling for failed or cancelled logins
- Role-based access (Admin / User)
- User profiles stored in Cloud Firestore
- Responsive, minimal UI

## Tech Stack

| Area | Technology |
|---|---|
| Framework | React Native with Expo |
| Web support | React Native for Web |
| Navigation | React Navigation (native stack) |
| Authentication | Google OAuth 2.0 via Firebase Authentication |
| Database | Cloud Firestore |
| State management | React Context API |
| Deployment | Netlify (web) |

## Folder Structure

```
hbplus-auth/
├── App.jsx
├── app.json
├── netlify.toml
├── firestore.rules
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── config/
    │   ├── constants.jsx        # allowed domain, roles, messages, colors
    │   └── firebase.jsx        # Firebase initialization
    ├── context/
    │   └── AuthContext.jsx      # auth state, domain check, logout
    ├── hooks/
    │   ├── useGoogleSignIn.web.jsx      # popup login (browser)
    │   └── useGoogleSignIn.native.jsx   # expo-auth-session login (mobile)
    ├── services/
    │   └── userService.jsx      # Firestore user profile functions
    ├── utils/
    │   └── validateDomain.jsx   # domain validation logic
    ├── components/
    │   ├── PrimaryButton.jsx
    │   └── Loader.jsx
    ├── navigation/
    │   └── AppNavigator.jsx     # protected routing
    └── screens/
        ├── LoginScreen.jsx
        └── DashboardScreen.jsx
```

Expo automatically loads `.web.js` files in the browser and `.native.js` files on Android and iOS. This lets one codebase use the right Google sign-in method on each platform.

## Setup Instructions

### Prerequisites
- Node.js 18 or higher (LTS recommended)
- A Google account and a Firebase project

### 1. Clone and install
```bash
git clone https://github.com/YOUR_USERNAME/hbplus-auth.git
cd hbplus-auth
npm install
```

### 2. Firebase configuration
1. Create a project at https://console.firebase.google.com
2. Go to **Authentication → Sign-in method** and enable **Google**
3. Go to **Authentication → Settings → Authorized domains** and make sure `localhost` is listed (add your deployed domain later)
4. Register a **Web app** in Project settings and copy the config values
5. Go to **Firestore Database → Create database**
6. Open the **Security** tab and publish the rules from `firestore.rules`

### 3. Environment variables
Copy `.env.example` to `.env` and fill in the values:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

EXPO_PUBLIC_ALLOWED_DOMAIN=hbplus.fit

EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
```

The Google client IDs are only needed for mobile. The web version does not use them.
After changing `.env`, restart the dev server with `--clear`.

### 4. Run the app

**Web**
```bash
npx expo start --web --clear
```

**Android** (needs Android Studio, an emulator or a device, and an Android OAuth client ID)
```bash
npx expo install expo-dev-client
npx expo run:android
```

**iOS** requires a Mac with Xcode:
```bash
npx expo run:ios
```

## Authentication Flow

1. The user clicks **Continue with Google**.
2. Google verifies the user's identity (web: popup, mobile: ID token through `expo-auth-session`).
3. Firebase creates a session and returns the user object with the email.
4. `AuthContext` listens to `onAuthStateChanged` and validates the email domain.
5. **Allowed domain:** the profile is loaded or created in Firestore (default role `user`) and the Dashboard is shown.
6. **Other domain:** the user is signed out immediately and the error message is displayed on the Login page.
7. **Logout:** the Firebase session is cleared and the user returns to the Login page.

## How Domain Restriction Works

The restriction is enforced in layers:

1. **Client check:** `isAllowedEmail()` in `src/utils/validateDomain.js` accepts an email only if it ends with `@hbplus.fit`. Including the `@` prevents lookalikes such as `user@evilhbplus.fit`.
2. **Session check:** the check runs on every authentication state change, so restored sessions are validated too, not just fresh logins.
3. **Server check:** Firestore security rules (`firestore.rules`) allow database access only for verified emails ending in `@hbplus.fit`. Even if someone bypasses the UI, the database returns no data.

The allowed domain is stored in one environment variable (`EXPO_PUBLIC_ALLOWED_DOMAIN`), so it can be changed without touching the code.

## Protected Routes

`AppNavigator` renders the screens conditionally:

- Logged in: only the **Dashboard** screen is registered
- Logged out: only the **Login** screen is registered

Because the Dashboard route does not exist for unauthenticated users, opening `/dashboard` directly in the browser shows the Login page. While the session is being checked, a loader is shown to avoid flashing the wrong screen.

## Role-Based Access

- New users get the role `user` when their profile is first created.
- To make someone an admin, edit the `role` field to `admin` in **Firestore → users → (user document)**.
- Admins see an extra **All Users** list on the Dashboard.
- Firestore rules prevent users from changing their own role, and only admins can read other users' profiles.

## Security Notes

- Tokens and sessions are managed by the Firebase SDK. They are never stored manually or put in URLs.
- On web the session is kept in browser storage by Firebase, and on mobile in AsyncStorage.
- Secrets are loaded from environment variables. `.env` is git-ignored and only `.env.example` is committed.
- Domain and role rules are enforced on the server through Firestore security rules.
- Firebase web API keys identify the project and are not secret. Access is controlled by the security rules and authorized domains.

## Deployment (Netlify)

1. Push the repository to GitHub.
2. In Netlify choose **Add new site → Import an existing project** and select the repository.
3. The build settings come from `netlify.toml`:
   - Build command: `npx expo export --platform web`
   - Publish directory: `dist`
   - A redirect rule sends all routes to `index.html`, so direct URLs like `/dashboard` work on refresh.
4. Add all `EXPO_PUBLIC_...` variables under **Site configuration → Environment variables**.
5. Add the Netlify domain to **Firebase → Authentication → Settings → Authorized domains**.

## Testing

- **Web:** tested on Chrome, on localhost and on the Netlify deployment.
- **Allowed domain:** a successful login opens the Dashboard and creates a Firestore profile.
- **Blocked domain:** login shows "Access restricted. Please login using your official domain email."
- **Protected route:** opening `/dashboard` while logged out shows the Login page.
- **Session:** refreshing the page keeps the user logged in.
- **Logout:** returns to the Login page and blocks the Dashboard again.
- **Roles:** new users get `user`, and changing the role to `admin` in Firestore shows the admin user list.
- **Domain configuration:** because no `@hbplus.fit` account was available, the allowed-domain flow was verified by temporarily setting the allowed domain to `gmail.com`, then restored to `hbplus.fit`.

## Mobile Support

The codebase is cross-platform. Mobile login is implemented in `src/hooks/useGoogleSignIn.native.js` (Google OAuth through `expo-auth-session` and Firebase), and Expo selects it automatically on Android and iOS. Web is the primary tested platform. Mobile was not tested on an emulator because of limited local storage on my development machine.

To run on Android: create an Android OAuth client ID in Google Cloud Console (package name plus SHA-1), add it to `.env`, then run `npx expo run:android`. iOS requires a Mac.

## Known Trade-off

Firebase briefly creates an authentication record for a non-domain Google account before the app signs it out. That user gets no access to the Dashboard or the database, because both the app and the Firestore rules reject them. Fully blocking account creation would require Firebase Blocking Functions, which need a paid plan.

## Author

JAY NIKHAR
