# Listening activity

There are two sides to this. An app can show what someone is listening to, or add to it. Neither needs Connect.

## Show what someone plays

For status displays and bots. This needs `listening:read`, and is `now-playing.js` from the [starter](/quick-start#_2-get-the-starter):

<<< ../starter/now-playing.js

Maple sends the `listening` event when you connect and whenever something changes. `lastPlayed` has the last song when nothing is playing.

If you only need it once, `GET /get/me` returns the same `listening`:

```js
import { request } from './maple.js';

const response = await request('/get/me', { scopes: ['listening:read'] });
const { listening } = await response.json();
```

## Share what your app plays

For music players. The songs show up for the person's friends and on Discord. This needs `listening:write`, and is `share.js` from the starter:

<<< ../starter/share.js

| Event            | When to send it                                            |
| ---------------- | ---------------------------------------------------------- |
| `playbackStart`  | A new song starts. Use a new `playbackId` each time.       |
| `playbackUpdate` | The person pauses, resumes or seeks, and every 30 seconds. |
| `playbackStop`   | The music stops. Send only the `playbackId`.               |

- Without an update for 90 seconds, Maple considers the song over.
- Only one device is shown at a time, and the newest `playbackStart` wins.
- If someone starts playing elsewhere, your updates return `ok: false`. Stop sending them until your next song.
- Set `discord` to `false` to leave Discord out.
- Friends only see it if the person's listening is public.

### Cover art

After `playbackStart`, you can upload a cover with `PUT /user/manage/me/albumArt`. Send a form with `playbackId` and `albumArt`, a JPG, PNG or GIF up to 3 MB.
