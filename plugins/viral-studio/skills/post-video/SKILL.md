---
name: post-video
description: Connects a YouTube channel and uploads a video made with Viral Studio, or explains how to post it to Instagram or TikTok. Use when the person wants to connect a social account, or upload, publish or post a video.
---

# Post a video

Posting is optional. The video must have `out/<name>.mp4` and a `post.json` (see the make-video skill). Run commands from the folder that holds `videos/`.

## YouTube

**Connect once.** The person does these steps in their own Google account:
1. In https://console.cloud.google.com, create a project and enable "YouTube Data API v3".
2. In Google Auth Platform, set the app up as External and add their own Google address as a test user.
3. Create an OAuth client of the type "Desktop app" and download its JSON file.
4. Give you the path to that file. They should not paste its contents in the chat, and you should not open it.

Then run `node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" youtube connect "<path>"`. A Google page opens, where they pick the channel and allow uploads. Google warns that the app is not verified, which is expected because it is their own. While the app is in testing, Google ends the sign-in after 7 days, so they connect again.

**Upload.** Uploading can't be fully undone. Before every upload, show the title, description, hashtags and privacy, and wait for a yes to that upload. Then run:

`node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" youtube upload <name> --privacy private`

Use `unlisted` or `public` only when the person said so for this video. Private is the default, so they can check it in YouTube Studio first. Give them the link. If an upload fails partway, ask them to look in YouTube Studio before you try again.

`node "${CLAUDE_PLUGIN_ROOT}/tool/run.mjs" "${CLAUDE_PLUGIN_DATA}" youtube disconnect` removes the saved sign-in.

A paid or gifted product video is marked as paid promotion on YouTube. If the command says that YouTube did not take the mark, the video went up as private: tell the person to tick "My video contains paid promotion" in YouTube Studio before they make it public.

## Instagram and TikTok
For a paid or gifted product video, remind them to switch on the app's own paid partnership or branded content label too. A long video is for YouTube only.

This plugin does not upload to them. Give the person the video, `out/cover.jpg` and the caption from `out/post.txt`, to post from the app on their phone.
- TikTok keeps posts from unapproved apps private, and does not approve apps made for one person or team.
- Instagram needs a professional account, a Meta developer app and, in most setups, the video on a public web address.

If they ask for these uploads, check the current rules first, because they change.
