# PokerNow Chrome Extension Design Document

## 1. Overview
This document outlines the architectural and technical design for a Chrome Extension that integrates with PokerNow (`pokernow.club` or `pokernow.com`). The goal of the extension is to extract live game state (pot size, player stacks, hole cards, community cards, current action) and overlay useful information, such as pot odds, player statistics (HUD), and hand history logging.

## 2. Real-Time Data Extraction Strategies

Based on an analysis of the PokerNow web client, there are two primary methods for extracting game state: **DOM Parsing** and **WebSocket Interception**. A robust extension will likely use a combination of both.

### Strategy A: DOM Parsing (`MutationObserver`)
PokerNow uses semantic class names, making it relatively straightforward to scrape the current visual state of the game.
- **Player Data**: `#table` contains `.table-player` elements. 
  - Player names can be found inside `.table-player-name`.
  - Chip stacks are inside `.table-player-stack`.
  - Player statuses (e.g., "check", "bet") appear in `.table-player-status-message`.
  - Active turn is denoted by the `.decision-current` class on the player container.
  - Folded/Sitting Out are denoted by `.fold`, `.folded`, or `.away` classes.
- **Pot Information**: Total pot size is neatly contained in `.table-pot-size` elements.
- **Cards**: All cards (hole cards and community cards) are represented by `.card` elements.
  - **Ranking**: A child element with class `.value` contains the rank (e.g., "A", "K", "10").
  - **Suit**: A child element with class `.suit` alongside a second class denoting the specific suit (e.g., `s` for spades, `h` for hearts).

**Implementation:** Inject a Content Script that uses `MutationObserver` on the `.table` element to detect DOM changes and parse the updated state.

### Strategy B: WebSocket Interception
PokerNow heavily utilizes **Socket.io** under the hood to push real-time game state updates to the client. This method is far superior for building a robust backend because it captures precise hand histories and action timings without relying on visual changes.

**Implementation:**
Since Content Scripts cannot directly access the JavaScript context of the page to intercept `WebSocket` or `Socket.io` objects, the extension must **inject a script into the page context**.
1. The Content Script injects an inline `<script>` tag pointing to an extension resource (e.g., `inject.js`).
2. `inject.js` overrides the global `WebSocket` constructor (or captures the Socket.io instance if exposed globally) to listen to all incoming and outgoing messages.
3. `inject.js` relays parsed Socket messages back to the Content Script using `window.postMessage()`.

## 3. Chrome Extension Architecture

### 3.1 Components
- **Injected Script (`inject.js`)**: Runs in the context of the webpage. Hooks into WebSockets to capture raw JSON game events and forwards them via `postMessage`.
- **Content Script (`content.js`)**: Runs in the isolated extension context on the PokerNow domain. 
  - Listens to `postMessage` from the injected script.
  - Uses `MutationObserver` as a fallback or to track visual coordinates for overlays.
  - Renders the UI Overlay (HUD).
  - Normalizes the captured data and sends it to the Background Script.
- **Background Script / Service Worker (`background.js`)**: 
  - Manages persistent state, such as storing hand histories in `chrome.storage.local`.
  - Optionally connects to an external backend server (e.g., for syncing hand histories or fetching advanced analytics).
- **Popup/Options Page**: Allows the user to configure HUD settings, toggle features, or review saved hand histories.

### 3.2 UI/Overlay Strategy
To build a HUD (Heads-Up Display) that does not break the PokerNow layout:
- The Content Script should create a separate, absolute-positioned container (e.g., `<div id="pn-ext-overlay">`) with a higher `z-index` than the game table.
- Utilizing `getBoundingClientRect()` on specific `.table-player` elements, the overlay can position stat boxes directly next to each player.
- **Note**: The table scales dynamically when the window is resized. The extension must attach an event listener to `window.onresize` to recalculate positions.

## 4. Proposed Features

1. **Real-Time Odds Calculator**
   - Given the player's hole cards and the community cards (extracted via DOM or Sockets).
   - Calculate winning probabilities and required pot odds for a call.
   - Display probabilities discreetly near the player's hand.

2. **Player HUD (Statistics)**
   - Volatility / Aggression frequency tracking.
   - VPIP (Voluntarily Put in Pot) and PFR (Pre-Flop Raise).
   - Display statistics as small tooltips next to player avatars.

3. **Hand History Logger**
   - Intercept end-of-hand socket messages.
   - Parse all actions and save them in a standardized format (similar to PokerStars hand history formats).
   - Allow exporting histories for use in desktop trackers like Holdem Manager or PokerTracker.

4. **Session Accounting (Buy-ins and Cash-outs)**
   - Track every time a player buys into the game or rebuys (via Socket.io updates or stack parsing).
   - Track when a player cashes out or leaves the table.
   - Provide a real-time accounting dashboard to show total money on the table, net buy-ins, and session profit/loss for accounting purposes.

## 5. Testing Protocol (Zero-Pixel Tolerance)

To ensure high-quality delivery, the extension will adhere to a rigorous **0-pixel tolerance End-to-End (E2E) testing protocol**:
- **Framework**: Playwright.
- **Unified Step Pattern**: A `TestStepHelper` utility will orchestrate all actions, assertions, and visual capture in a single atomic `step()` method.
- **Determinism**: Tests must rely on stable elements (locators based on roles or text) and avoid non-deterministic data.
- **Visual Snapshots**: Every test step captures a visual screenshot to verify that the UI overlay and parsed data align perfectly, asserting strict zero-pixel discrepancies against baseline images.

## 6. Security & Limitations

- **Spectator Limitations**: The extension will only have access to information the client receives. If spectating, hole cards of other players will remain hidden until showdown, even in the WebSocket data.
- **Terms of Service**: Automated overlays or odds calculators might violate PokerNow's terms of service or a private game's rules. The extension should be used responsibly and primarily for educational/logging purposes.
- **Site Changes**: DOM classes and WebSocket internal payload structures are subject to change. The extension will require maintenance to survive PokerNow site updates.
