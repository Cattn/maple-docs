# Personal tokens

A personal token uses your app with your own account, without linking it first. It's the easiest way to make something just for yourself, like a script or a home automation.

## Get one

Open [your app](https://play.maple.music/developers), press **Create token** next to **Personal token**, and copy it. You only see it once.

## Use it

Send it like an access token. This shows what you're playing, and needs `listening:read`:

```sh
curl https://api.maple.music/get/me -H "Authorization: Bearer YOUR_TOKEN"
```

The [starter](/quick-start#_2-get-the-starter) uses your token instead of linking when it's in `MAPLE_TOKEN`:

::: code-group

```sh [macOS and Linux]
MAPLE_TOKEN=YOUR_TOKEN node now-playing.js
```

```powershell [Windows]
$env:MAPLE_TOKEN = 'YOUR_TOKEN'
node now-playing.js
```

:::

You can use it for [connections](/devices#connecting) too, in the same `Authorization` header.

## Good to know

- It only works for your own account. To let other people use your app, use [linking](/linking).
- It can do whatever your app's permissions allow. If you change those, your token changes with them.
- It doesn't expire, so there's nothing to refresh.
- Each app has one. Make another app if you want separate tokens for separate things.
- You can replace or remove it on your app's page, or remove it in Maple's settings under **Connections**. The old one stops working right away.

::: warning
Anyone who has your token can use your app as you. Don't put it in code you share or upload. If it gets out, replace it.
:::
