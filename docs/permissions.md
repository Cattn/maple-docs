# Permissions

Pick your app's permissions on [its page](https://play.maple.music/developers), then ask for the ones you need in `scope`, separated by spaces. Only ask for what you use, since people see the list before they allow it.

| Scope             | People see                                           |
| ----------------- | ---------------------------------------------------- |
| `offline_access`  | Nothing. It keeps the app linked, and it's required. |
| `listening:read`  | See what you're listening to                         |
| `listening:write` | Share what you're listening to                       |
| `connect:device`  | Appear in Maple Connect                              |
| `connect:remote`  | See and control your Maple devices                   |

## Every app

`GET /get/me` returns the person's `id`, `username`, `name` and `pfp` (a base64 image or `null`). Email addresses are never shared.

## `listening:read`

`GET /get/me` also returns `listening`, shortened here. The `listening` event sends the same thing live. See [Listening activity](/listening#show-what-someone-plays). There's no listening history.

```json
{
	"listening": {
		"current": {
			"title": "Night Drive",
			"artist": "Paper Lanterns",
			"album": "After Hours",
			"duration": 214,
			"playing": true,
			"position": 12.4
		},
		"lastPlayed": {
			"title": "Night Drive",
			"playedAt": "2026-12-22T21:04:11.000Z"
		}
	}
}
```

## `listening:write`

Report what your app plays. See [Listening activity](/listening#share-what-your-app-plays).

## `connect:device`

Be a device people control from Maple. See [Connect devices](/devices).

## `connect:remote`

See and control someone's devices, including their playlists and songs. See [Remotes](/remotes).

## Changing permissions

If you remove one, it's taken away from everyone right away. If you add one, people need to link your app again before you can use it.

Apps can't send or receive songs, manage friends, or change account settings.
