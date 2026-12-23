# Connect devices

A Connect device shows up in Maple next to someone's phone and computer. They can see what it's playing and control it. Your app needs `connect:device`. It can bring its own music, or [receive songs](/transfers) from Maple.

The [quick start](/quick-start) builds a working speaker. This page explains each part of it.

## Connecting

Maple uses [Socket.IO](https://socket.io) version 4 over WebSocket, at `https://api.maple.music`. Send your access token when you connect:

```js
const socket = io('https://api.maple.music', {
	transports: ['websocket'],
	extraHeaders: { authorization: `Bearer ${accessToken}` }
});
```

The connection stays open after the token expires, so you only need a new one to reconnect. If Maple answers with `Invalid session`, refresh your token first. `connect()` in [`link.mjs`](/linking#in-node-js) handles this. A [personal token](/personal-tokens) doesn't expire, so you don't need any of it.

## Registering

Send `peer:register` every time you connect:

```js
socket.on('connect', async () => {
	const reply = await socket.emitWithAck('peer:register', {
		id: '3f0c1c7e-5b0e-4a53-9f43-2f1b7a5d8c10',
		name: 'My speaker',
		capabilities: { control: true, commands: ['seek', 'volume'] },
		protocol: 1
	});
});
```

| Field                   |                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `id`                    | A UUID that stays the same for this device. Maple combines it with the link and returns the final ID. |
| `name`                  | What people see in Connect, up to 40 characters.                                                      |
| `capabilities.control`  | `true` to be controllable.                                                                            |
| `capabilities.commands` | The extra controls you support. Maple hides the rest.                                                 |
| `capabilities.library`  | `true` if people can browse playlists on it.                                                          |
| `capabilities.receive`  | `true` if it can [receive songs](/transfers#receive-songs). Needs `transfer:receive`.                 |

One connection is one device. Open another connection for each extra speaker.

## Sending state

Send `connect:state` whenever something changes. Maple works out the position between updates. Send `null` when nothing is loaded.

- Times are in seconds, and `volume` goes from 0 to 100.
- `loop` is `off`, `all` or `one`.
- `queue` is up to 50 upcoming songs.
- `track.artwork` is optional: a JPG, PNG or WebP as a `data:` URL, up to 96,000 characters.

Every other field in the [example](/quick-start#_3-add-the-code) is required. Maple ignores a state with missing or invalid fields, without an error.

## Commands

Answer `connect:command` within 6 seconds with `{ ok: true }`, or `{ ok: false, error: 'Why' }` to show a message.

| Command                                       | Comes with                                   |
| --------------------------------------------- | -------------------------------------------- |
| `toggle`, `play`, `pause`, `next`, `previous` | Nothing. Support all five.                   |
| `seek`                                        | `position`                                   |
| `volume`                                      | `volume`                                     |
| `shuffle`                                     | `enabled`                                    |
| `loop`                                        | `mode`                                       |
| `playIndex`                                   | `index` in the queue you sent, starting at 0 |
| `playCollection`                              | `kind`, and maybe `id` and `trackId`         |
| `continue`                                    | `snapshot`, and maybe `replace` and `exact`  |
| `enqueue`                                     | `tracks`, and maybe `next`                   |

### Continuing a queue

List `continue` in your `commands`, and the music carries on when someone switches to your app. `snapshot` has the `current` song, up to 300 songs `before` it and 300 after it in `queue`, the `position`, and whether it was `playing`.

Find those songs in your own music, or [ask for them](/transfers#asking-for-songs). Then reply with a `result`:

```js
reply({ ok: true, result: { matched: true, missing: 0 } });
```

- `matched` is whether you can play the `current` song. If it's `false`, Maple tells the person, and offers to send the song if your app can receive it.
- `missing` is how many of the other songs you skipped.

### Adding to the queue

List `enqueue` too, and people can add songs to your app's queue while something else plays. It comes with up to 300 `tracks`. Put them at the end, or right after the current song if `next` is `true`. If nothing is playing, start with the first one.

Find or [ask for](/transfers#asking-for-songs) the songs like with `continue`, and reply with the same `result`. Then send your state, so the new songs show up in Maple.

## Playlists

With `library: true`, Maple sends `connect:query`. Reply within 10 seconds with `{ ok: true, result }`, where `result` has the same `type` as the query.

| Query        | Result                                                |
| ------------ | ----------------------------------------------------- |
| `library`    | `playlists`, `albumCount`, `trackCount`               |
| `albums`     | `items`, `offset`, `total`                            |
| `collection` | `collection`, `tracks`, `offset`, `total`             |
| `artwork`    | `artwork`: a `data:` URL or `null` for each `kind:id` |

A playlist or album is `{ kind, id, name, subtitle, count }`, where `kind` is `playlist`, `album` or `library`. Lists come in pages, using `offset` and `limit` from the query. The [reference](/reference) has every type.
