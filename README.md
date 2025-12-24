# GoIT Mobile Design 11

## Homework 9

- Designed a dark theme with a theme switcher using React context.
- Refactored API requests to Redux Toolkit.

## Docs

- Dependencies notes: [`DEPENDENCIES.md`](DEPENDENCIES.md).

## Scripts

```sh
npm run storybook
npm run ios
npm run android
```

## Navigation Structure

- Stack Navigation:
  - RootStack: Login -> AppDrawer.
  - ChatsStack: ChatsList -> Chat (chat screen).
- Drawer Navigation:
  - Drawer: Chats (ChatsStack), Support (placeholder).

## Screen Relations
- Login -> AppDrawer (after pressing Login).
- ChatsList -> Chat (open a specific chat).

## Screen Params
- Chat: { chatId, username } to render the header and chat data.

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
