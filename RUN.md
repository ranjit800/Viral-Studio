# How to run Viral Studio

Pick one way to use it: **Claude Code in a terminal** or **VS Code**. Both use the same plugin, so installing it in one also installs it in the other on the same computer.

## 1. What you need

| Need | Details | Cost |
|---|---|---|
| A Claude account with Claude Code | Pro, Max, Ultra, Team or Enterprise, or a Claude Console account that pays per use. **The free Claude plan does not include Claude Code.** [See prices](https://claude.com/pricing) | Paid |
| Node.js 20 or newer | [nodejs.org](https://nodejs.org), the LTS version | Free |
| Chrome or Edge | Windows already has Edge | Free |
| A computer | Windows 10 (1809) or newer, macOS 13 or newer, or Linux, with 4 GB of memory or more | |
| Internet and disk space | About 2 GB free. The first video downloads about 200 MB of voice files, the natural English voices about 660 MB more, the natural Hindi voices about 930 MB more, and the first Bengali video about 77 MB more | Free |

You do not need an API key, a voice service or a video editor. FFmpeg is installed for you.

Check Node.js in a terminal. It should print `v20` or higher:

```
node --version
```

## 2. Get the plugin

**From GitHub:** you only need the repository name, written as `OWNER/REPO`. For a private repository, Git must already be signed in to GitHub on your computer.

**From the zip:** unzip it somewhere you will keep it, such as `C:\Tools\viral-studio`. Use that folder path wherever this guide says `OWNER/REPO`.

## 3A. Run it with Claude Code (terminal)

1. Install Claude Code. In Windows PowerShell:

   ```powershell
   irm https://claude.ai/install.ps1 | iex
   ```

   On macOS or Linux:

   ```bash
   curl -fsSL https://claude.ai/install.sh | bash
   ```

2. Open a **new** terminal and check it:

   ```
   claude --version
   ```

3. Add the plugin:

   ```
   claude plugin marketplace add OWNER/REPO
   claude plugin install viral-studio@viral-studio-plugins
   ```

   With the zip, the first line is `claude plugin marketplace add "C:\Tools\viral-studio"`.

4. Make a folder for your videos and start Claude there:

   ```
   mkdir my-videos
   cd my-videos
   claude
   ```

   The first time, sign in with your paid Claude account in the browser page that opens.

5. Say:

   ```
   Create a video using my Viral Studio
   ```

## 3B. Run it with VS Code

1. Install [VS Code](https://code.visualstudio.com) 1.94 or newer.
2. Open **Extensions**, search for **Claude Code** by Anthropic, and click **Install**.
3. Make a folder for your videos and open it with **File > Open Folder**.
4. Open the Claude panel: press `Ctrl+Shift+P` (`Cmd+Shift+P` on a Mac) and run **Claude Code: Open in New Tab**. Sign in with **Claude.ai subscription**.
5. Type `/plugins` in the prompt box. On the **Marketplaces** tab, enter `OWNER/REPO` or your folder path.
6. On the **Plugins** tab, find **Viral Studio**, click **Install**, and choose **Install for you**.
7. Start a new conversation and say:

   ```
   Create a video using my Viral Studio
   ```

## 4. What happens next

1. Claude sets up the tool. The first time takes a few minutes.
2. The **question screen** opens in your browser. Answer the questions, pick an animation style from the moving previews, add your own pictures or clips if you have any, and click **Make my video**. If you leave your own view empty, or write "research karle", Claude researches the topic and chooses a view by itself. If it doesn't open, use the link Claude shows you.
3. Go back to the chat. Claude shows you the script. Say yes, or say what to change.
4. Claude draws the scenes and makes the video.
5. Your files are in `videos/<name>/out/`: the video, `cover.jpg`, `subtitles.srt` and `post.txt`.

Claude may ask for permission to run commands. That is normal: it needs to run the tool on your computer.

To change a video, say so in the same chat, for example "make the ending shorter". Viral Studio remembers your logo, voice, colours and music for next time.

You can also start it with `/viral-studio:make-video`.

### A YouTube video you like

One question asks for a YouTube link. It is optional, and works for one video and for many products. Say what you like: the look, the pace, the motion or the order. Claude watches the video for ideas and then makes something of its own. It never copies the footage, music or words.

- To watch it, Claude needs a browser it can see: the built-in browser in the Claude desktop app, or the Claude in Chrome extension. Claude may ask you to allow YouTube there.
- In a plain terminal or VS Code without that extension, Claude can't watch it and tells you so. Send 4 to 8 screenshots or a screen recording in the chat instead.
- Claude sees the pictures but can't hear the sound. Say it in your own words if you like the music.

### Long videos

Choose 5, 8 or 10 minutes on the question screen. The video is wide, for normal YouTube, and has chapters.

- It uses much more of your Claude plan than a Short, because Claude draws every scene. On a small plan, start with 5 minutes. If you reach your limit, wait for the reset and say "continue my video". Finished chapters are kept.
- The final render can take from ten minutes to an hour, depending on your computer. Keep it plugged in and awake.

### 3D stories

Choose **3D story** to show how a thing works or is built: a pump, a lock, a tunnel. The video is a small 3D world with a cartoon person. The ground and the machines are cut open, so that viewers see inside.

- It is free. Everything is drawn on your own computer. No AI video service and no paid 3D program is used.
- Drawing takes longer than for the other styles. With a graphics card such as a GTX 1660 SUPER, 30 seconds of video draws in under a minute. Without one it can take half an hour or more. Keep it plugged in and awake.
- The look is a clean cartoon, not a film: people are simple, and rooms and grass look drawn, not photographed.

### Study videos

Choose **Study video** and say what confuses people about the topic. For JavaScript, Claude runs the code to show the real result. For Python lessons, install Python first.

### Product videos

Choose **Product video**. You need:

- 3 to 5 real photos, on a plain background that has another colour than the product
- the facts from the pack or the brand
- your honest opinion, and whether you were paid, got it free, or own the brand

For an ad that looks like a commercial, pick the **3D studio** style and **Music only**, at 15 seconds. One sharp photo of the front of the pack, standing upright and taken from straight in front, is the most important picture. Press **Listen** to hear the six free tracks. If you add your own music, use only music you are allowed to use in ads.

If it is an ad, a label stays on the video and in the post text. Rules differ between countries and brands, so check yours before you post.

**Many products at once.** Say: *"Make ads for all products in this folder using my Viral Studio"*. The question screen opens with a card for each product. Photos in your folder, or in a `photos` folder inside it, are on the cards already. If there are none, drop them on the screen: one photo makes one product. Type the name, choose how you know the product, and add what the pack says if the photo doesn't show it. Sound, language, motion, logo and music are chosen once for all. You see all the words first. Each ad takes about 3 to 8 minutes, so ten products can take an hour. The computer must stay on, and if it stops, say "continue my ads".

Best photo: straight from the front, sharp, at least 1500 pixels tall, on a plain background.

### "Stopped before the final render"

The new video is too close to an earlier one. Claude reads what has to change and fixes it. Your own opinion on the question screen helps the most. This check lowers the risk of videos that look mass-produced, but only YouTube decides what it pays for.

## 5. Post to YouTube (optional)

Say **"Connect my YouTube"** and Claude guides you. You need a free Google Cloud project. Uploads are private unless you ask for something else. For Instagram and TikTok, post from your phone with the cover and the text in `post.txt`.

## 6. If something goes wrong

| Problem | What to do |
|---|---|
| `claude` is not recognized | Open a new terminal. If it still fails, run the install command again |
| `node` is not recognized | Install Node.js, then open a new terminal |
| Claude doesn't use Viral Studio | Run `claude plugin list` and check that it is enabled, then start a new chat. Or type `/viral-studio:make-video` |
| The question screen doesn't open | Copy the link from the chat into your browser. It works only on the same computer |
| "Could not open Chrome or Edge" | Install Chrome or Edge |
| "FFmpeg was not found" | On Windows run `winget install Gyan.FFmpeg`, then open a new terminal |
| The voice does not download | Check that your network allows `huggingface.co`, then run it again. It goes on where it stopped |
| "The photo library is busy" | Wait a few minutes. The rest of the video still works |
| An iPhone photo (HEIC) is refused | Save or send it as JPG first |
| "The product could not be told apart from its background" | Take the photo again on a wall or paper of another colour |
| Claude says it can't view the YouTube video | It is private, limited, or there is no browser Claude can see. Send screenshots or a screen recording in the chat |
| You reached your Claude limit | Wait for it to reset. Your files are saved, so you can continue |

## 7. Update or remove

```
claude plugin marketplace update viral-studio-plugins
claude plugin update viral-studio@viral-studio-plugins
```

```
claude plugin uninstall viral-studio@viral-studio-plugins
```

Restart Claude Code after an update. Your videos stay in your own folder either way.
