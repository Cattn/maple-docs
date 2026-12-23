# Listening activity

There are two sides to this. An app can show what someone is listening to, or add to it. Neither needs Connect.

Set up a project like in the [quick start](/quick-start), and run these files the same way.

## Show what someone plays

For status displays and bots. This needs `listening:read`:

<<< ../examples/now-playing.mjs{js}

Maple sends the `listening` event when you connect and whenever something changes. `lastPlayed` has the last song when nothing is playing.

If you only need it once, `GET /get/me` returns the same `listening`:

```js
const response = await fetch('https://api.maple.music/get/me', {
	headers: { authorization: `Bearer ${process.env.MAPLE_TOKEN}` }
});
const { listening } = await response.json();
```

## Share what your app plays

For music players. The songs show up for the person's friends, and on their Discord profile if they connected it in Maple's settings. This needs `listening:write`:

<<< ../examples/share.mjs{js}

| Event            | When to send it                                            |
| ---------------- | ---------------------------------------------------------- |
| `playbackStart`  | A new song starts. Use a new `playbackId` each time.       |
| `playbackUpdate` | The person pauses, resumes or seeks, and every 30 seconds. |
| `playbackStop`   | The music stops. Send only the `playbackId`.               |

- Without an update for 90 seconds, Maple considers the song over.
- Only one device is shown at a time, and the newest `playbackStart` wins.
- If someone starts playing elsewhere, your updates return `ok: false`. Stop sending them until your next song.
- To leave Discord out, add `discord: false` to `playbackStart`.
- Friends only see it if the person's listening is public.

### Cover art

After `playbackStart`, you can upload a cover with `PUT /user/manage/me/albumArt`. Send a form with `playbackId` and `albumArt`, a JPG, PNG or GIF up to 3 MB.
