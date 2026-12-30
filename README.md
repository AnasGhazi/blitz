# Blitz

A two-player duel played across two screens. Put two devices side by side: shots leave one screen and land on the other.

**To play:** open the site on one device and press Play. Scan the QR code with the other device (or type the 4-character code there) and press Play on it too.

- Laptop: arrows or WASD to move, hold X or Space to charge, let go to shoot.
- Phone: left thumb moves, hold the right side to charge, let go to shoot.

It is a static site with no build step: `index.html`, `audio/`, and two bundled MIT-licensed libraries, [PeerJS](https://peerjs.com) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator). The two browsers talk directly to each other over WebRTC. PeerJS's free public server only introduces them.
