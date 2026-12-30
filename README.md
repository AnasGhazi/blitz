# Blitz

A two-player duel played across two screens. Shots leave one screen and land on the other.

**To play:** open the site on two devices and press Play on both. They find each other. With more people nearby, challenge someone from the list. *Invite* gives you a link and QR code for a private game.

- Laptop: arrows or WASD to move, hold X or Space to charge, let go to shoot. Esc leaves, M mutes.
- Phone: held in landscape. Left thumb moves, hold the right side to charge, let go to shoot.
- Two phones: put their top edges together. A laptop and a phone, or two laptops: side by side.

## How it works

A static site with no build step: `index.html`, `audio/`, and two bundled MIT-licensed libraries, [PeerJS](https://peerjs.com) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator).

Everyone who has the site open joins one lobby. One player's browser acts as its hub and the rest connect to it over WebRTC; if it leaves, another takes over. Two players in a match also connect directly. PeerJS's free public server only introduces the browsers.

Players start automatically only with devices recognised as nearby: the connection runs inside the local network, both share a public address (looked up with Google's and Cloudflare's STUN servers, or ipify.org), or they have played before. Anyone else has to be challenged and accept.
