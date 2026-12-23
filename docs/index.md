---
title: What are Maple apps?
---

# What are Maple apps?

A Maple app is anything outside of Maple that links to someone's Maple account. Such as a speaker, a bot, or a game mod. You can make apps for anyone, or just yourself.

## What you can make

| Idea                                                                          | Guide                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------ |
| **A speaker or player** that you control from Maple, like an Alexa app        | [Connect devices](/devices)                |
| **A remote** for your phone or computer, like a Stream Deck button            | [Remotes](/remotes)                        |
| **A music player** that shows your friends what you're listening to           | [Listening activity](/listening)           |
| **A status display or bot** that shows what you're currently playing in Maple | [Permissions](/permissions#listening-read) |
| **A downloader or backup** that adds songs to Maple, or keeps copies of them  | [Sending and receiving songs](/transfers)  |

An app can use any combination of these permissions.

## How it works

1. **You make an app** in Maple and pick what it needs access to.
2. **Your app shows a short code.** Someone enters it in Maple, sees what the app is asking for, and chooses Allow.
3. **Your app is linked** to their account, and stays linked until they remove it.

There's no approval process. Apps that Maple hasn't checked say "Not reviewed by Maple" when someone links them.

## Making something just for you

Make the app, run it on your own computer or a Raspberry Pi, and link it once. You don't need a website, a server or a public address, and nobody else sees it. For small scripts, a [personal token](/personal-tokens) even skips the linking.

## What apps can't do

- **See anything people haven't allowed.** They choose when they link the app, and can remove it at any time.
- **Get into the account.** Apps never see a password or email address, and can't change account settings.
- **Copy a whole library quietly.** Without asking, an app can only be allowed to get the songs someone plays on it. For anything else, Maple asks them first.
- **Change or remove songs.** An app can be allowed to add new ones, but the ones already there stay as they are.

## Before you start

You need a Maple account and a little programming experience. The examples use Node.js, but any language that can make web requests works. Apps that run inside a web page aren't supported yet.

Ready? The [quick start](/quick-start) links your first app in a few minutes.
