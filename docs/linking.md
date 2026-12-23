# Linking

Linking lets other people use your app with their own Maple account. If it's only for you, use a [personal token](/personal-tokens) instead.

## In Node.js

This file links an account, saves its tokens, renews them, and reconnects when needed. Save it as `link.mjs` next to your app, and paste in the client ID from [your app's page](https://play.maple.music/developers). It isn't a secret.

<<< ../examples/link.mjs{js}

Then change how your app connects. In `speaker.mjs` from the [quick start](/quick-start), replace `io(…)` and its import with:

```js
import { connect } from './link.mjs';

const socket = await connect('connect:device');
```

List the [permissions](/permissions) you need, separated by spaces. The first time, it prints a link where someone can allow your app. After that, it connects by itself.

## In other languages

Maple uses the standard [OAuth device flow](https://datatracker.ietf.org/doc/html/rfc8628), so your language may already have a library for it. There's no client secret.

Is your app only for your own account? A [personal token](/personal-tokens) skips all of this.

### 1. Ask for a code

```sh
curl https://api.maple.music/api/auth/device/code \
  -d client_id=YOUR_CLIENT_ID \
  --data-urlencode "scope=offline_access connect:device"
```

`scope` is `offline_access` plus the [permissions](/permissions) you need, separated by spaces.

```json
{
	"device_code": "Zk3v…",
	"user_code": "KTPX4M7Q",
	"verification_uri": "https://play.maple.music/link",
	"verification_uri_complete": "https://play.maple.music/link?user_code=KTPX4M7Q",
	"expires_in": 900,
	"interval": 5
}
```

### 2. Show it

Show `user_code` and `verification_uri`. If your app has a screen, turn `verification_uri_complete` into a QR code. If it runs on the person's computer, open it for them.

### 3. Wait for your tokens

Send this every `interval` seconds:

```sh
curl https://api.maple.music/api/auth/oauth2/token \
  --data-urlencode "grant_type=urn:ietf:params:oauth:grant-type:device_code" \
  -d device_code=THE_DEVICE_CODE \
  -d client_id=YOUR_CLIENT_ID
```

Until they're ready, you get one of these in `error`:

| Error                   | What to do                                        |
| ----------------------- | ------------------------------------------------- |
| `authorization_pending` | Keep asking.                                      |
| `slow_down`             | Wait 5 seconds longer between requests.           |
| `expired_token`         | The code is older than 15 minutes. Get a new one. |
| `access_denied`         | The person chose Deny. Stop.                      |

Then you get an `access_token` and a `refresh_token`. Send the access token with every request:

```sh
curl https://api.maple.music/get/me \
  -H "Authorization: Bearer THE_ACCESS_TOKEN"
```

### 4. Keep it linked

An access token lasts an hour. Get a new one with the refresh token:

```sh
curl https://api.maple.music/api/auth/oauth2/token \
  -d grant_type=refresh_token \
  -d refresh_token=THE_REFRESH_TOKEN \
  -d client_id=YOUR_CLIENT_ID
```

- Every refresh gives you a **new refresh token**. Save it before you do anything else.
- If the reply gets lost, you can send the same request again for 5 minutes.
- A refresh token lasts a year from the last time you used it.
- Tokens give access to someone's account, so store them somewhere private.

::: warning
Using an old refresh token after those 5 minutes unlinks every copy of your app on that person's account.
:::

## When something is refused

| Status | Meaning                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| `401`  | The access token expired or the app was unlinked. Refresh it. If that returns `invalid_grant`, link again. |
| `403`  | Your app doesn't have the permission, or apps can't use that route.                                        |
| `429`  | Too many requests. You can ask for 10 codes a minute.                                                      |

## Unlinking

People can remove your app in Maple's settings. If your app has its own sign-out button, call this:

```sh
curl https://api.maple.music/api/auth/oauth2/revoke \
  -d client_id=YOUR_CLIENT_ID \
  -d token_type_hint=refresh_token \
  -d token=THE_REFRESH_TOKEN
```
