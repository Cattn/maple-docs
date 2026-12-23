# Quick start

Make a speaker that shows up in Maple Connect, then control it from Maple. It takes a few minutes, and what you end up with is a good base for your own app.

You need a Maple account and [Node.js](https://nodejs.org) 22 or later. Using another language? See [Personal tokens](/personal-tokens) or [Linking](/linking).

## 1. Make an app

[Create an app](https://play.maple.music/developers/new) in Maple. Give it a name, tick **Appear in Maple Connect**, and press **Create app**. Then press **Create token** at the top, and copy the token.

## 2. Get the starter

<a href="/starter.zip" target="_self" download>Download starter.zip</a>, unzip it, and paste your token into `token.env`:

```ini
MAPLE_TOKEN=maple_…
```

Keep that file private. Anyone who has your token can use your app as you.

## 3. Run it

In a terminal, in the starter's folder:

```sh
npm install
npm start
```

```
My speaker is in Maple Connect.
```

## 4. Control it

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

The starter has three more small apps. Tick the permission on [your app's page](https://play.maple.music/developers) and save, then run the file. Your token stays the same.

| Run                   | What it does                             | Permission                         | Guide                                                      |
| --------------------- | ---------------------------------------- | ---------------------------------- | ---------------------------------------------------------- |
| `node remote.js`      | Lists and controls your devices          | See and control your Maple devices | [Remotes](/remotes)                                        |
| `node now-playing.js` | Shows what you're listening to in Maple  | See what you're listening to       | [Listening activity](/listening#show-what-someone-plays)   |
| `node share.js`       | Shares a song as your listening activity | Share what you're listening to     | [Listening activity](/listening#share-what-your-app-plays) |

## Let other people use it

Your token only works for you. To let anyone link your app to their own account:

1. Remove your token from `token.env`.
2. Copy the client ID from your app's page, and paste it at the top of `maple.js`. It isn't a secret.
3. Run the app. It prints a link where they can allow it.

`maple.js` keeps it linked from then on. [Linking](/linking) explains how that works.

## Building with AI

Give your assistant this link. It has these docs, the starter's code and the exact types in one file:

```
https://docs.maple.music/llms-full.txt
```
