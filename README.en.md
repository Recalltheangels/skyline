<div align="center">

![Skyline](docs/banner.png)

A free, open source Chrome extension that blocks adult websites.

**[⬇️ Download](https://github.com/Recalltheangels/skyline/releases/latest)** · **[🌐 Website](https://recalltheangels.github.io/skyline/)** · **[📜 Logs](https://recalltheangels.github.io/skyline/logs.html?l=en)** · **[Português](README.md)**

</div> 


https://github.com/user-attachments/assets/9d75cc9d-1173-4820-b7a8-fc9895628b52



## ✨ Features

| | |
|---|---|
| 🚫 **Blocking** | Tens of thousands of adult sites, plus your own list |
| 🔎 **Clean searches** | Safe search, with adult results hidden on Google, Bing and DuckDuckGo |
| 🌱 **Lite mode** | Option without blocking: supportive notes over time and games (snake and memory). It asks for confirmation, marks the calendar and resets the count, which stays paused in lite. Messages live in [`docs/mensagens.json`](docs/mensagens.json) |
| 🔥 **Clean days** | Days in a row, with your best. They only count in blocking mode |
| ⏳ **Time to think** | A 1-hour wait to turn it off |
| 🙋 **Blocked by mistake** | Sites outside the adult list can be allowed right away for 10 minutes; others wait 1 hour. If you like, report it in GitHub Issues |
| 🤝 **Guardian** | Someone you trust gets phone alerts (attempts, requests to turn it off, the extension going silent), with an optional password |
| 🔄 **Updates** | New version notice and a [Logs page](https://recalltheangels.github.io/skyline/logs.html?l=en) |
| 🏦 **Sensitive pages** | Nothing is loaded inside banks and login pages |
| 📅 **Motivation** | Attempt calendar and sticky notes |
| 👻 **Ghost mode** | Screens turn into a fake ad blocker |
| 💾 **Backup** | Encrypted file with a 12-digit code |
| 🌍 **Language** | English or Portuguese, automatic |

## 📦 Install

1. Download `skyline.zip` from **[Releases](https://github.com/Recalltheangels/skyline/releases/latest)** and extract it into a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `skyline` folder.
4. Under **Details**, turn on **Allow in Incognito**.

## 🔄 How to update

1. Download the new `skyline.zip` from [Releases](https://github.com/Recalltheangels/skyline/releases/latest).
2. Extract it **over** the same folder as before.
3. In `chrome://extensions`, click **reload** ↻ on Skyline. **Do not click Remove**: it erases your data.

## 🤝 How to set up the guardian

1. Your guardian installs the free **ntfy** app on their phone.
2. In Skyline, open **Guardian > Turn on alerts**; they add the name shown in ntfy.
3. Send the test and type the code they get.

The "silent" alert arrives after 3 days, also if the computer stays off. The free ntfy service does not guarantee delivery.

## ⚠️ Limits

No blocker catches everything, and proxies or VPNs can get around it. The extension can be removed through Chrome, and people who know developer tools can bypass it. Mobile Chrome is not supported.

## 🔒 Privacy

Skyline has no servers of its own and collects nothing. Data stays in your browser, encrypted with AES-256-GCM. The key lives on the same computer, so it makes reading harder but not impossible.

It connects to only two services: **GitHub**, to check for a new version (can be turned off), and **[ntfy](https://ntfy.sh)**, only if you turn the guardian on. No visited address is sent.

On recognized bank and login pages, no Skyline code is loaded inside the page. The permission Chrome shows is still broad, because blocking needs it.

## 🤖 Transparency

Skyline was programmed with artificial intelligence and human ideas.

Made by [Recalltheangels](https://github.com/Recalltheangels). Domain list: [StevenBlack/hosts](https://github.com/StevenBlack/hosts) (MIT).
