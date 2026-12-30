# Blitz

A two-player duel played across two screens. Shots leave one screen and land on the other.

**To play:** open the site on two devices on the same wifi and press Play on both. With more people around, challenge someone from the list. To play someone on another network, use *Invite from elsewhere* and send them the link or QR code.

- Laptop: arrows or WASD to move, hold X or Space to charge, let go to shoot. Esc leaves, M mutes.
- Phone: held in landscape. Left thumb moves, hold the right side to charge, let go to shoot.
- Two phones: put their top edges together. A laptop and a phone, or two laptops: side by side.

## How it works

A static site with no build step: `index.html`, `audio/`, and two bundled MIT-licensed libraries, [PeerJS](https://peerjs.com) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator).

Browsers can't scan a local network, so players are grouped by public internet address, found through Google's public STUN server (or ipify.org if that fails). Only a hash of it is used as the group name. One player's browser acts as the hub and the rest connect to it over WebRTC. PeerJS's free public server only introduces them.
