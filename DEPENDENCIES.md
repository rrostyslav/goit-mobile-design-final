# Dependencies

## Анімації
- Поки що не бачу анімацій у коді; є лише `scrollToEnd({ animated: false })` у `components/screens/ChatScreen/MessagesList/MessagesList.tsx`.
- Для анімації добре підійде `components/common/ThemeToggle/ThemeToggle.tsx` - перемикач теми можна оживити плавною зміною індикатора/фону або коротким transition між станами.

## Часті оновлення або ререндери
- `components/screens/ChatScreen/MessagesList/MessagesList.tsx` - список повідомлень оновлюється разом із `messages` у сторі (це очікувана поведінка); для оптимізації можна стежити, щоб `messages` не перебудовувався без реальних змін (наприклад, через мемоізовані селектори).

## Великі залежності у package.json
- `expo`, `react`, `react-native`, `react-dom`, `react-native-web`.
- `@react-navigation/*`, `react-native-screens`, `react-native-gesture-handler` - навігація.
- `react-native-reanimated`, `react-native-worklets` - анімації (поки що не використані в коді).
- `react-native-paper` (UI-компоненти).
- `@gorhom/bottom-sheet` - bottom sheet (поки що не використаний у коді).
- `@reduxjs/toolkit`, `react-redux` (стан).
- `react-native-svg` (SVG-рендеринг).
