# Reference

Everything an app can use, in one place. The base address is `https://api.maple.music`.

## Requests

| Request                        | Permission        | Body                                                  |
| ------------------------------ | ----------------- | ----------------------------------------------------- |
| `POST /api/auth/device/code`   | None              | Form: `client_id`, `scope`                            |
| `POST /api/auth/oauth2/token`  | None              | Form: see [Linking](/linking)                         |
| `POST /api/auth/oauth2/revoke` | None              | Form: `client_id`, `token`, `token_type_hint`         |
| `GET /get/me`                  | Any linked app    | Returns `Person`. `listening` needs `listening:read`. |
| `PUT /user/manage/me/albumArt` | `listening:write` | Multipart form: `playbackId`, `albumArt`              |
| `GET /public/get/pfp/:id`      | None              | Returns someone's profile picture                     |

Send `Authorization: Bearer TOKEN` to the ones that need a permission, with an access token or a [personal token](/personal-tokens). A `403` has `insufficient_scope` or `not_available_to_apps` in `error`.

## Events you send

Except for `connect:state`, they all take a callback for the reply.

| Event             | Permission                                               | Send                          | Reply           |
| ----------------- | -------------------------------------------------------- | ----------------------------- | --------------- |
| `peer:register`   | Any `connect` one, `transfer:receive` or `transfer:send` | `Registration`                | `RegisterReply` |
| `connect:state`   | `connect:device`                                         | `State` or `null`             | None            |
| `connect:sync`    | `connect:remote`                                         | Nothing                       | `DeviceState[]` |
| `connect:command` | `connect:remote`                                         | `{ targetDeviceId, command }` | `Reply`         |
| `connect:query`   | `connect:remote`                                         | `{ targetDeviceId, query }`   | `QueryReply`    |
| `playbackStart`   | `listening:write`                                        | `PlaybackStart`               | `Reply`         |
| `playbackUpdate`  | `listening:write`                                        | `PlaybackUpdate`              | `Reply`         |
| `playbackStop`    | `listening:write`                                        | `PlaybackStop`                | `Reply`         |
| `peer:request`    | `transfer:receive`                                       | `{ trackIds }`                | `Reply`         |
| `peer:respond`    | `transfer:receive`                                       | `{ transferId, accepted }`    | `TransferReply` |
| `peer:ready`      | `transfer:receive`                                       | `{ transferId, peerId }`      | `TransferReply` |
| `peer:offer`      | `transfer:send`                                          | `Offer`                       | `TransferReply` |
| `peer:finish`     | `transfer:receive` or `transfer:send`                    | `{ transferId, outcome }`     | `TransferReply` |
| `peer:cancel`     | `transfer:receive` or `transfer:send`                    | `{ transferId }`              | `TransferReply` |

Anything else replies `{ ok: false, error }`.

## Events you receive

| Event               | Permission                            | You get                                                   |
| ------------------- | ------------------------------------- | --------------------------------------------------------- |
| `connect:command`   | `connect:device`                      | `{ from, command }`, and a callback for your `Reply`      |
| `connect:query`     | `connect:device`                      | `{ from, query }`, and a callback for your `QueryReply`   |
| `connect:state`     | `connect:remote`                      | `DeviceState`. `state` is `null` when a device goes away. |
| `peer:devices`      | `connect:remote`                      | `Device[]`                                                |
| `listening`         | `listening:read`                      | `{ id, listening }`, with a `Listening`                   |
| `playbackOwnership` | `listening:write`                     | `{ playbackId }` of the song being shown, or `null`       |
| `peer:incoming`     | `transfer:receive`                    | `IncomingOffer`                                           |
| `peer:decision`     | `transfer:send`                       | `{ transferId, accepted }`                                |
| `peer:connect`      | `transfer:send`                       | `{ transferId, peerId }`                                  |
| `peer:ended`        | `transfer:receive` or `transfer:send` | `{ transferId, reason }`                                  |

`from` is the `{ id, name }` of the device that sent it.

## Limits

| What                            | Limit                                  |
| ------------------------------- | -------------------------------------- |
| Codes                           | 10 a minute, and each lasts 15 minutes |
| Access token                    | 1 hour                                 |
| Refresh token                   | 1 year from the last use               |
| Personal token                  | Doesn't expire. One per app.           |
| Answering a command             | 6 seconds                              |
| Answering a query               | 10 seconds, and 900 KB                 |
| `queue` in a state              | 50 songs                               |
| `artwork` in a state            | 96,000 characters                      |
| Titles, artists and albums      | 512 characters                         |
| Device name                     | 40 characters                          |
| Song and collection IDs         | 128 characters                         |
| `playbackId`                    | 64 letters, digits, `-` or `_`         |
| Playback without an update      | 90 seconds                             |
| Songs in a request or batch     | 500                                    |
| Songs in an `enqueue`           | 300                                    |
| Requesting songs without asking | 24 hours after the queue was played    |
| Answering an offer              | 5 minutes                              |
| Cover art with a song           | 5 MB                                   |

## Types

Times are in seconds, except `age`, `createdAt` and `modifiedAt`, which are in milliseconds.

<<< ../reference/types.ts

## Maple's source

Maple is open source. If something here isn't clear, this is the code it describes:

| File                                                                                                | What's in it                           |
| --------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`api/types/connect.ts`](https://github.com/Cattn/Maple/blob/main/api/types/connect.ts)             | Connect states, commands and queries   |
| [`api/types/peer.ts`](https://github.com/Cattn/Maple/blob/main/api/types/peer.ts)                   | Devices and registering                |
| [`src/lib/peerManager.ts`](https://github.com/Cattn/Maple/blob/main/src/lib/peerManager.ts)         | How songs are sent                     |
| [`api/types/playback.ts`](https://github.com/Cattn/Maple/blob/main/api/types/playback.ts)           | Listening activity                     |
| [`api/validation/connect.ts`](https://github.com/Cattn/Maple/blob/main/api/validation/connect.ts)   | Exact rules for states and commands    |
| [`api/validation/playback.ts`](https://github.com/Cattn/Maple/blob/main/api/validation/playback.ts) | Exact rules for listening activity     |
| [`api/iomanager/apps.ts`](https://github.com/Cattn/Maple/blob/main/api/iomanager/apps.ts)           | Which events apps can use              |
| [`api/iomanager/connect.ts`](https://github.com/Cattn/Maple/blob/main/api/iomanager/connect.ts)     | How commands and queries are passed on |
| [`api/auth/apps.ts`](https://github.com/Cattn/Maple/blob/main/api/auth/apps.ts)                     | Linking, and how long tokens last      |
| [`api/tests/apps.test.ts`](https://github.com/Cattn/Maple/blob/main/api/tests/apps.test.ts)         | Working examples of nearly everything  |
