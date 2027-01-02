# Dive Deeper: chatting with Rook

**Status:** idea for later, noted January 1, 2027. Nothing here is built unless it says so.

## The idea

Dive Deeper should feel like texting Rook himself. People ask him things, and he answers from his infinite knowledge.

- **Button:** Rook is integrated into the Dive Deeper button.
- **Chat:** tapping it opens a conversation with Rook, like texting a friend.
- **While the AI works on an answer:** a little emoji of Rook's face shows, as if he's typing.
- **Maybe:** Rook sits on top of the chat, interacting somehow.

## Already in place

- Rook's face is the Dive Deeper button's symbol, and he jumps into it at the end of onboarding.

## Still to decide

- Whether Rook sits on top of the chat, and what he does there.

## Where it lives in the code

- Chat screen: `src/screens/DiveDeeperScreen.tsx`
- Button: `src/components/BottomDock.tsx`
- Rook's face as an icon: `src/mascot/RookMark.tsx`
- Animated Rook: `src/mascot/SparkMascot.tsx`
