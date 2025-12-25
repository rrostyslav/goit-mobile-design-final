# GoIT Final project - Chat Application

A React Native chat app with authentication, real-time messaging, and profile editing.

## Firebase setup

1) Create a Firebase project.
2) Enable Authentication: Email/Password.
3) Create Firestore (Native mode) and apply rules from `firestore.rules`.
4) Create Realtime Database and apply rules from `database.rules.json`.

Note: Firebase Storage is not required. Profile photos are saved as data URLs in Firestore.

## Environment variables

Update `.env` with your Firebase config:

- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_FIREBASE_DATABASE_URL`

You can find these values in Firebase Console → Project settings → General → Your apps (Web).

Optional:
- `EXPO_PUBLIC_API_BASE_URL` (only needed for mock API data if used).

## Run the app

```sh
npm install
npm run android
# or
npm run ios
```

## Screenshots

<table>
  <tr>
    <th align="center">Light Theme</th>
    <th align="center">Dark Theme</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/LoginScreen.png" alt="Login Screen" /></td>
    <td align="center"><img src="docs/dark-theme/theme-toggle.png" alt="Theme Toggle (Dark)" /></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/Drawer.png" alt="Drawer" /></td>
    <td align="center"><img src="docs/dark-theme/chat-list.png" alt="Chat List (Dark)" /></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/ChatsList.png" alt="Chats List" /></td>
    <td align="center"><img src="docs/dark-theme/chat.png" alt="Chat (Dark)" /></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/Chat.png" alt="Chat" /></td>
    <td align="center"></td>
  </tr>
</table>
