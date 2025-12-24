# Dependencies

## Анімації до змін
- Поки що не бачу анімацій у коді; є лише `scrollToEnd({ animated: false })` у `components/screens/ChatScreen/MessagesList/MessagesList.tsx`.
- Для анімації добре підійде `components/common/ThemeToggle/ThemeToggle.tsx` - перемикач теми можна оживити плавною зміною індикатора/фону або коротким transition між станами.

## Часті оновлення або ререндери
- `components/screens/ChatsListScreen/ChatListRow/ChatListRow.tsx` - рядок чату може перевідмальовуватись зайво через нестабільні функції; зараз стабілізовано через `React.memo`, `useMemo` та `useCallback` (див. лог у dev-режимі).

## Великі залежності у package.json
- `expo`, `react`, `react-native`, `react-dom`, `react-native-web`.
- `@react-navigation/*`, `react-native-screens`, `react-native-gesture-handler` - навігація.
- `react-native-reanimated`, `react-native-worklets` - анімації (поки що не використані в коді).
- `react-native-paper` (UI-компоненти).
- `@gorhom/bottom-sheet` - bottom sheet (поки що не використаний у коді).
- `@reduxjs/toolkit`, `react-redux` (стан).
- `react-native-svg` (SVG-рендеринг).
