# Remotes

A remote sees and controls someone's Maple devices, like a Stream Deck button or a watch app. It needs `connect:remote`.

Set up a project like in the [quick start](/quick-start), and save this as `remote.mjs`:

<<< ../examples/remote.mjs{js}

List the devices, or control one by name:

```sh
node --env-file=.env remote.mjs
node --env-file=.env remote.mjs "My speaker" next
```

## What you can do

| Event             |                                                                 |
| ----------------- | --------------------------------------------------------------- |
| `peer:devices`    | You receive every online device, now and whenever that changes. |
| `connect:sync`    | Ask what every device is playing.                               |
| `connect:state`   | You receive a device's new state when it changes.               |
| `connect:command` | Send `targetDeviceId` and a `command`.                          |
| `connect:query`   | Send `targetDeviceId` and a `query` to browse playlists.        |

- Register first, with `control: false` if your app can't be controlled itself.
- Commands and queries are the ones listed in [Connect devices](/devices#commands).
- To add songs to a device's queue without interrupting it, send `enqueue` with `tracks` from its `collection` query. Leave out their `artwork`, and set `next` to `true` to play them next. Maple's own devices skip songs they don't have, and `result.missing` says how many.
- Check `capabilities.commands` before you show a control. If it's missing, the device supports them all.
- `connect:sync` and `connect:state` include `age`, how many milliseconds old the state is. If the device is playing, add `age / 1000` to `position`, which is in seconds.
