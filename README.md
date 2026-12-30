# Blitz

A two-player duel played across two screens. Shots leave one screen and land on the other.

**To play:** open the site on two devices and press Play on both. They find each other. With more people nearby, challenge someone from the list. *Invite* gives you a link and QR code for a private game.

- Laptop: arrows or WASD to move, hold X or Space to charge, let go to shoot. Esc leaves, M mutes.
- Phone: held in landscape. Left thumb moves, hold the right side to charge, let go to shoot.
- Two phones: put their top edges together. A laptop and a phone, or two laptops: side by side.

## How it works

`index.html`, `audio/` and two bundled MIT-licensed libraries, [PeerJS](https://peerjs.com) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator). No build step. `api/ws.js` is a small WebSocket relay that runs as a Vercel Function.

Everyone who has the site open joins one lobby, over two routes at once:

1. **The relay.** Works anywhere the page itself loads, including between two phones that can't reach each other directly. It keeps the current players in memory and stores nothing.
2. **Browser to browser.** One player's browser acts as the hub and the rest connect to it over WebRTC. Two players in a match also connect directly. PeerJS's free public server introduces them. This is faster when it works and covers for the relay.

Players start automatically only with devices recognised as nearby: same public address, a connection inside the local network, or having played before. Anyone else has to be challenged and accept.

Only one of the devices playing together plays the music (a computer if there is one). *Music on/off* is on the menu.

**Releasing:** change `BUILD` in `index.html` and `build` in `version.json` to the same new value, so that tabs left open on phones update themselves.
