# Quick start

Make a speaker that shows up in Maple Connect, then control it from Maple. It takes about five minutes, and what you end up with is a good base for your own app.

You need a Maple account and [Node.js](https://nodejs.org) 22 or later. Using another language? See [Linking](/linking).

## 1. Make an app

[Create an app](https://play.maple.music/developers/new) in Maple. Give it a name, tick **Appear in Maple Connect**, and copy its client ID.

## 2. Get the starter

<a href="/starter.zip" target="_self" download>Download starter.zip</a> and unzip it.

| File             | What it's for                                                                   |
| ---------------- | ------------------------------------------------------------------------------- |
| `app.js`         | Your app. It starts out as a speaker that pretends to play three songs.         |
| `maple.js`       | Links your app, keeps it linked, and connects to Maple. You can leave it alone. |
| `remote.js`      | A remote that lists and controls your devices.                                  |
| `now-playing.js` | Shows what you're listening to in Maple.                                        |
| `share.js`       | Shares a song as your listening activity.                                       |

## 3. Add your client ID

Paste it at the top of `maple.js`. It isn't a secret.

```js
const CLIENT_ID = 'PASTE_YOUR_CLIENT_ID';
```

## 4. Run it

In a terminal, in the starter's folder:

```sh
npm install
npm start
```

It prints a link. Open it, check that it's your app, and choose **Allow**. A few seconds later:

```
My speaker is in Maple Connect.
```

You only do this once. The next time, it connects by itself. If the app is just for you, you can skip this step with a [personal token](/personal-tokens).

## 5. Control it

Open Maple, press the devices button, and pick **My speaker**. Press play, skip a song or change the volume, and your app prints what it was told to do:

```
Chrome on Windows: toggle → playing Night Drive
Chrome on Windows: next → playing Glass Coast
```

## Make it yours

This is all of `app.js`:

<<< ../starter/app.js

- **Play real music.** `commands` runs whenever someone presses something in Maple. Start, stop or skip your own player there.
- **Show the real song.** Replace `songs` with what your player has, and call `sendState()` when something changes.
- **Change the name** people see by editing `name`.
- **Add controls** like shuffle by listing them in `commands` under `capabilities`, and handling them in the `commands` object.

[Connect devices](/devices) covers everything a speaker can do.

## Try the others

Each one needs its own permission. Turn it on in [your app](https://play.maple.music/developers), then run the file.

| Run                   | Permission                     | Guide                                                    |
| --------------------- | ------------------------------ | -------------------------------------------------------- |
| `node remote.js`      | See and control your devices   | [Remotes](/remotes)                                      |
| `node now-playing.js` | See what you're listening to   | [Listening activity](/listening#show-what-someone-plays) |
| `node share.js`       | Share what you're listening to | [Listening activity](/listening)                         |

## Building with AI

Give your assistant this link. It has these docs, the starter's code and the exact types in one file:

```
https://docs.maple.music/llms-full.txt
```
