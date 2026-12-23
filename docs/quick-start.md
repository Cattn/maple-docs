# Quick start

Make a speaker that shows up in Maple Connect, then control it from Maple. It's one file, and a good base for your own app.

You need a Maple account and [Node.js](https://nodejs.org) 22 or later.

## 1. Make an app

[Create an app](https://play.maple.music/developers/new) in Maple. Give it a name, tick **Appear in Maple Connect**, and press **Create app**. Then press **Create token** at the top, and copy the token.

## 2. Set up a project

```sh
mkdir my-speaker
cd my-speaker
npm install socket.io-client
```

In that folder, make a file called `.env` with your token in it:

```ini
MAPLE_TOKEN=maple_…
```

Keep it private. Anyone who has your token can use your app as you.

## 3. Add the code

Make a file called `speaker.mjs`. It pretends to play two songs:

<<< ../examples/speaker.mjs{js}

## 4. Run it

```sh
node --env-file=.env speaker.mjs
```

```
My speaker is in Maple Connect.
```

Open Maple, press the devices button, and pick **My speaker**. Press play or skip a song, and your app prints what it was told to do:

```
toggle → playing Night Drive
next → playing Glass Coast
```

## Make it yours

- **Play real music.** Start, stop or skip your own player where the commands are handled.
- **Show the real song.** Replace `songs` with what your player has, and call `sendState()` whenever something changes.
- **Change the name** people see by editing `name`.
- **Add volume, seeking and more** with [Connect devices](/devices).
- **Let other people use it** by [linking](/linking) their accounts. Your token only works for you.

## Make something else

Each of these has an example to start from. Tick the permission on [your app's page](https://play.maple.music/developers) and save. Your token stays the same.

| App                                                                 | Permission                         |
| ------------------------------------------------------------------- | ---------------------------------- |
| [A remote](/remotes)                                                | See and control your Maple devices |
| [A now playing display](/listening#show-what-someone-plays)         | See what you're listening to       |
| [Sharing what your app plays](/listening#share-what-your-app-plays) | Share what you're listening to     |
| [Sending songs to Maple](/transfers#send-songs)                     | Send songs to you                  |

## Building with AI

Give your assistant this link. It has these docs, the examples and the exact types in one file:

```
https://docs.maple.music/llms-full.txt
```
