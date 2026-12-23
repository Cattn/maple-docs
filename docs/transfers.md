# Sending and receiving songs

An app can receive songs from someone's Maple library, or send songs to it. Files go between the app and their device, and Maple's servers never store them.

| Permission           | What your app can do                                             | Do people get asked? |
| -------------------- | ---------------------------------------------------------------- | -------------------- |
| `transfer:receive`   | Receive songs they send to it, and ask for more                  | Each time you ask    |
| `transfer:automatic` | Get songs from a queue they play on it. Needs `transfer:receive` | No                   |
| `transfer:send`      | Offer songs to them                                              | Each time you offer  |
| `transfer:add`       | Add songs to their library without asking. Needs `transfer:send` | No                   |

Maple has to be open on one of their devices, with peer-to-peer transfers turned on in its settings. People can also turn off automatic songs for every app there, and then Maple asks them each time.

Set up a project like in the [quick start](/quick-start), then install what these examples need:

```sh
npm install peerjs node-datachannel music-metadata
```

## Receive songs

This shows up as a speaker, and saves the songs in any queue you play on it. It needs `connect:device`, `transfer:receive` and `transfer:automatic`. Save it as `receive.mjs`:

<<< ../examples/receive.mjs{js}

Run it, then play something in Maple and pick **My speaker** from the devices button.

### Asking for songs

Send `peer:request` with up to 500 `trackIds`. The reply is `{ ok: true }` once they're on their way, and each one arrives as its own `peer:incoming`.

- **Without asking:** with `transfer:automatic`, every song has to be in the last queue the person played on your app from Maple, or added to it since, in the past 24 hours. They come with the [`continue`](/devices#continuing-a-queue) and [`enqueue`](/devices#adding-to-the-queue) commands.
- **With a prompt:** anything else shows a prompt in Maple. People have a minute to answer, so wait up to 90 seconds for the reply.
- **A few at a time:** ask for the songs you need soonest, then ask again when they arrive. If someone sends songs themselves, that goes first and yours are canceled, so ask again a little later.
- **Keep what you have:** a song keeps its `id`, so you can skip the ones you already saved.

To only receive songs people send you, leave out `peer:request`. Register with `capabilities: { control: false, receive: true }`, and your app needs nothing but `transfer:receive`.

## Send songs

This offers a file to Maple. It needs `transfer:send`. Save it as `send.mjs`:

<<< ../examples/send.mjs{js}

```sh
node --env-file=.env send.mjs song.mp3
```

Without `transfer:add`, all of the person's open devices show Maple's incoming popup, and the first to answer gets the song. With it, the song goes to the device that connected last, and Maple shows a short notice.

- To pick the device, add its `id` as `targetDeviceId`. You need `connect:remote` to see [their devices](/remotes).
- Songs they already have, with the same title and artist, are skipped when they're added without asking.
- Your app can have one offer open at a time. An offer expires after 5 minutes without an answer.

### Sending several songs

Offer them as a batch, so people only answer once. Offer the first song with this `batch`, then the next one after each `peer:ended`:

| Field            |                                                                               |
| ---------------- | ----------------------------------------------------------------------------- |
| `id`             | A UUID for the batch                                                          |
| `index`, `count` | Which song this is, starting at 0, and how many there are, up to 500          |
| `remainingBytes` | The size of this song and all the ones after it                               |
| `tracks`         | Only with the first song: `{ title, artist, file }` for every song, in order  |
| `album`          | Optional: the album's name. Add `albumArtist` too.                            |
| `playlist`       | Optional: a name. Maple makes a playlist from the songs. Use this or `album`. |

`title` and `artist` in the list have to match what you send with each song, cut to 200 characters.

## How a song is sent

You only need this to write it in another language.

1. The sender offers a file with `peer:offer`, and the receiver gets `peer:incoming`.
2. The receiver answers with `peer:respond`, and the sender gets `peer:decision`.
3. The receiver opens a [PeerJS](https://peerjs.com) peer at `https://api.maple.music/peerjs`, with the `transferId` as its ID.
4. The sender gets `peer:connect`. It opens a peer with the ID `<transferId>-sender`, and connects to `transferId` with PeerJS's `binary` serialization over a reliable data channel.
5. They exchange the messages below, then the receiver sends `peer:finish`. Both get `peer:ended`.

| Message | From     | Fields                                                           |
| ------- | -------- | ---------------------------------------------------------------- |
| `start` | Sender   | `transferId`, `size`, `chunkSize`, `sendWindow`, `track`         |
| `ack`   | Receiver | `nextOffset`: how many bytes have arrived. Send 0 after `start`. |
| `chunk` | Sender   | `offset`, `bytes`                                                |
| `end`   | Sender   | `sha256` of the whole file, in hex                               |

- `chunkSize` is always 16,384 and `sendWindow` is always 262,144. Every chunk is full size except the last.
- Never have more than `sendWindow` bytes waiting for an `ack`. Receivers should send one at least every 65,536 bytes, and after the last chunk.
- Maple only accepts those two IDs, from when the receiver accepts until the transfer ends. Any other ID is refused with a `403`.
- Listen for connections as soon as you open the receiving peer, since the sender starts right away.
- Each step has a 15 second limit. If something goes wrong, send `peer:finish` with `outcome: 'failed'`.

The [reference](/reference) has every type.
