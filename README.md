<div align="center">

# 🌌 Nebula

**A dark, rounded and elegant theme for Jellyfin 12 and Emby**

Glass effect · violet → cyan gradient · smooth animations · featured carousel

![Jellyfin 12](https://img.shields.io/badge/Jellyfin-12.x-8b5cf6?style=for-the-badge&logo=jellyfin&logoColor=white)
![Emby 4.9+](https://img.shields.io/badge/Emby-4.9+-52b54b?style=for-the-badge&logo=emby&logoColor=white)
![Install](https://img.shields.io/badge/install-1_minute-22d3ee?style=for-the-badge)
![MIT License](https://img.shields.io/badge/license-MIT-555?style=for-the-badge)

![Home page with Nebula](screenshots/inicio.jpg)

</div>

---

## ✨ Before and after

The original screenshots show a Spanish-language server. The local theme files use English for Nebula's own labels.

![Stock Jellyfin vs Nebula](screenshots/antes-despues.jpg)

<table>
<tr>
<td width="50%"><img src="screenshots/ficha.jpg" alt="Movie page"><br><b>Movie page</b>: the logo replaces the title, round buttons, audio and subtitle tracks as cards.</td>
<td width="50%"><img src="screenshots/biblioteca.jpg" alt="Library"><br><b>Library</b>: rounded cards, glass menus and clean filters.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/temporada.jpg" alt="Season"><br><b>Episodes</b> as cards, with a "✓ Watched" badge and a short overview.</td>
<td width="50%" align="center"><img src="screenshots/movil.jpg" alt="Mobile" width="80%"><br><b>Mobile</b>: everything adapted to small screens.</td>
</tr>
</table>

**What changes, in short:**

| | |
|---|---|
| 🔘 **Everything rounded** | Cards, pill buttons, glass menus and dialogs, thin scrollbars, Inter font |
| 🎬 **Movie page** | Logo instead of title, animated entrance, custom audio/subtitle dropdowns, circular cast photos |
| 📺 **Episodes** | Cards with a play button on hover and a watched badge |
| ▶️ **Player** | Gradient pause button, glowing progress bar, glass "skip intro" |
| 🔐 **Everything else** | Login, search, TV guide and favorites to match |
| 📱 **Mobile** | Adapted to narrow screens |

---

## 🚀 Installing the English theme

**1.** Sign in to Jellyfin with an **administrator** account. Click your **user picture** (top right) → **Dashboard**.

**2.** In the left menu, open **Branding** (appearance customization).

**3.** Back up anything already in **Custom CSS code**, then paste the contents of this copy of [`nebula.css`](nebula.css) before your other CSS rules. If you already have a Nebula theme import from `nemesbak/jellyfin-nebula`, remove that import so you're not loading both versions. Keep any unrelated custom CSS, and keep all `@import` lines above the CSS rules.

**4.** Click **Save** at the bottom.

**5.** Reload the page with **Ctrl + F5** (Mac: **Cmd + Shift + R**). On mobile, close the app or tab and open it again.

This changes the theme for users who allow server custom CSS. It does not translate Jellyfin's built-in interface, library names, or media metadata. If Jellyfin's own menus are still in Spanish, set the display language to English in your Jellyfin user settings. Media descriptions and artwork come from your library's metadata.

For the large home carousel, follow [Featured carousel](#-featured-carousel-optional) below. The original upstream URLs do not pick up changes made in this local copy.

---

## 🎨 Options

Copy the contents of any option file you want and paste them **after** the theme CSS in the same Custom CSS box. If you already import an option from upstream, replace that import with the pasted option so it takes effect after the theme. The original filenames are kept so existing links still work.

### 🌈 Accent color

Swap the violet → cyan for another color. Use **only one** of these files:

![Accent colors](screenshots/opcion-acentos.png)

[Coral](opciones/acento-coral.css) · [Emerald](opciones/acento-esmeralda.css) · [Ocean](opciones/acento-oceano.css) · [Pink](opciones/acento-rosa.css) · [Gold](opciones/acento-oro.css) · [White](opciones/acento-blanco.css)

<details>
<summary>🎛️ Want your own exact color?</summary>

Paste this below the theme and change the colors (each one as `#hex` and as `R,G,B` numbers):

```css
:root {
  --nb-a1: #ff6b6b; --nb-a1-rgb: 255,107,107;   /* color 1 */
  --nb-a2: #ffa94d; --nb-a2-rgb: 255,169,77;    /* color 2 */
  --nb-on-accent: #fff;                          /* text on buttons (use #111 if your colors are light) */
}
```
</details>

### 🧭 Top bar

Jellyfin 12 puts your libraries in the top bar. If you prefer a cleaner bar:

![Top bar options](screenshots/opcion-cabecera.png)

| I want… | Copy this file's contents |
|---|---|
| A **minimal** bar (just logo, search and user) | [Minimal top bar](opciones/cabecera-minima.css) |
| Hide only the **libraries** | [Hide libraries](opciones/ocultar-bibliotecas-cabecera.css) |
| Hide only **Favorites** | [Hide Favorites](opciones/ocultar-favoritos-cabecera.css) |
| Hide only the **"More"** menu | [Hide the More menu](opciones/ocultar-menu-mas.css) |

> You don't lose anything: libraries are still under "My Media" on the home page and in the ☰ menu.

### 🏷️ Text title instead of the logo

By default the item page shows the movie's **logo**. If you prefer the written name:

![Logo or text title](screenshots/opcion-titulo.jpg)

[Use text titles](opciones/titulo-en-texto.css)

### 🃏 Centered card text

Nebula left-aligns the title and year. To center them like stock Jellyfin:

![Card text](screenshots/opcion-tarjetas.jpg)

[Center card text](opciones/tarjetas-texto-centrado.css)

### 🐢 No animations

For slow devices, TVs, or if you just don't like the effects. Everything appears instantly:

[Disable animations](opciones/sin-animaciones.css)

### 📋 Full example

For the theme with a coral accent and a minimal top bar, paste the contents of [`nebula.css`](nebula.css), then [Coral](opciones/acento-coral.css), then [Minimal top bar](opciones/cabecera-minima.css).

---

## 📺 Nebula for Emby

Using **Emby**? Nebula is also available for Emby 4.9 / 4.10, with the same look and the same carousel.

<table>
<tr>
<td width="50%"><img src="screenshots/emby-inicio.jpg" alt="Emby: home with carousel"><br><b>Home</b> with the featured carousel and pill tabs.</td>
<td width="50%"><img src="screenshots/emby-ficha.jpg" alt="Emby: item page"><br><b>Item page</b> with glass buttons, pill tracks and circular cast.</td>
</tr>
<tr>
<td width="50%"><img src="screenshots/emby-reproductor.jpg" alt="Emby: player"><br><b>Player</b> with a gradient center button, violet→cyan progress bar and more readable controls.</td>
<td width="50%"><img src="screenshots/emby-capitulos.jpg" alt="Emby: chapters in the player"><br><b>Chapters</b> and the other player tabs as pills.</td>
</tr>
</table>

**1. The theme:** in Emby click the gear **⚙ (Manage Emby Server) → Dashboard → General** and paste the contents of [`emby/nebula-emby.css`](emby/nebula-emby.css) into **Custom CSS**. Remove any existing import of the same upstream theme, then save and reload with **Ctrl + F5**.

**2. The carousel (optional):** use the [manual install](#-featured-carousel-optional) with [`emby/nebula-emby-home.js`](emby/nebula-emby-home.js) to get the English carousel.

> Emby supports the `--nb-hero-*` settings below unless marked Jellyfin-only. Paste them after the theme in **Custom CSS**. The option stylesheets above are for Jellyfin.

---

## ❓ FAQ

<details>
<summary><b>I pasted the CSS and nothing changed</b></summary>

1. Make sure you clicked **Save**.
2. Reload with **Ctrl + F5** (the browser caches the old version).
3. Check that you pasted the contents of `nebula.css`, not just the filename, and that your client allows server custom CSS.
</details>

<details>
<summary><b>Does it work on my TV / phone app?</b></summary>

It works everywhere Jellyfin's **web client** is used: browsers (desktop and mobile), **Jellyfin Media Player** and the official **Android** app (which is the web client inside). "Native" apps like **Android TV, Swiftfin (iPhone/Apple TV) or Findroid** don't load custom CSS, so you won't see it there.
</details>

<details>
<summary><b>Does my local copy update automatically?</b></summary>

No. To update, replace the pasted CSS and optional carousel script with the files from your updated local copy.
</details>

<details>
<summary><b>Does it work with Jellyfin 10.x?</b></summary>

It's built for **Jellyfin 12**. On 10.x it partly works (the top bar and settings pages are different in 12).
</details>

<details>
<summary><b>How do I remove it?</b></summary>

Remove the Nebula CSS from **Custom CSS code** (*Dashboard → Branding*), or restore your backup, then save and reload. If you installed the carousel, see [how to remove it](#-removing-the-carousel).
</details>

---

## 🎠 Featured carousel (optional)

The carousel is the **big image on the home page** that rotates on its own: recent titles you haven't watched yet, with their logo, year, rating, genres, overview and two buttons: **Play now** and **More info**. It pauses on hover, and on mobile you can swipe it.

![With and without carousel](screenshots/opcion-carrusel.jpg)

> 🤔 **Why is it separate?** Jellyfin only allows CSS (colors and shapes). The carousel is a small program (JavaScript), and adding it requires giving Jellyfin permission once. It only adds the carousel and touches nothing else.

### Install the English carousel

If you already installed the upstream carousel with a watcher or scheduled task, [remove it](#-removing-the-carousel) **before** installing the local script. Otherwise, the watcher can restore the Spanish version. Choose **one** of these methods:

- **Jellyfin plugin:** Use a JavaScript injection plugin or install one by following its own instructions. Add a script with the full contents of [`nebula-home.js`](nebula-home.js), replacing any existing Nebula script. **Do not paste `install/cargador.js`**: it loads the original upstream script.
- **Manual install:** Copy [`nebula-home.js`](nebula-home.js) to Jellyfin's web folder (usually `jellyfin-web`). For Emby, use [`emby/nebula-emby-home.js`](emby/nebula-emby-home.js) and the `dashboard-ui` folder. Back up `index.html` and insert the matching tag just before `</body>`:

   ```html
   <!-- Jellyfin -->
   <script defer src="nebula-home.js"></script>
   ```

   ```html
   <!-- Emby -->
   <script defer src="nebula-emby-home.js"></script>
   ```

Save and reload with **Ctrl + F5**. Server updates can overwrite a manual install.

### Original upstream installer

> The command and Docker examples in this section download the original upstream files, not the English files in this folder. To use this translation, follow the local installation steps above instead.

Open a **terminal on the machine where Jellyfin or Emby runs**, paste this and press Enter:

```bash
curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh | bash
```

Reload Jellyfin/Emby with **Ctrl + F5**. That's it! 🎉

The installer does everything by itself:
- 🔍 **Finds** all your Jellyfin and Emby servers, whether in Docker or installed directly. You don't need to know what anything is called.
- 🎠 **Adds** the carousel to each one.
- 🔁 **Re-adds it** automatically when you update Jellyfin/Emby (updates wipe it) and after a server reboot.

#### 📍 Where do I paste the command?

| I have… | Where the terminal is |
|---|---|
| 🟠 **Unraid** | Top right, the **`>_`** icon (Terminal). Paste and done. |
| 🟤 **Proxmox** (LXC or VM) | Paste it **inside** the LXC or VM where Jellyfin/Emby runs: select it in the left list → **Console**. *Not* in the Proxmox host shell. |
| 🐳 **Docker on Linux** (Ubuntu, Debian, Raspberry Pi…) | Any terminal or SSH. If it asks for permissions, use `… \| sudo bash`. |
| 🔵 **Synology / QNAP** | Enable **SSH** (Synology: *Control Panel → Terminal & SNMP*), log in with PuTTY or a terminal, type `sudo -i` and paste. |
| 🐧 **Jellyfin/Emby installed without Docker** (Debian, Ubuntu, *helper-scripts* LXC…) | That machine's terminal, with `sudo` if you're not root: `curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh \| sudo bash` |

<details>
<summary>🐳 I use Docker Compose or Portainer (if you don't know what this is, skip it)</summary>

**What is this?** It's **another way to install the same thing**. If you set up Jellyfin or Emby with a `docker-compose.yml` file, or from **Portainer**, you may prefer to keep Nebula in that same file alongside everything else. If none of this rings a bell, **you don't need it**: use the command above.

**What does it do?** It creates a tiny container called `nebula` that acts as a "helper": it finds your Jellyfin and Emby, adds the carousel, and if an update removes it, adds it back on its own.

#### 📝 With a `docker-compose.yml` file

1. Open your `docker-compose.yml` (the same one where Jellyfin or Emby is).
2. Find the `services:` line. Below it you'll see your apps (e.g. `jellyfin:`).
3. Paste this **at the end of the file**, keeping the leading spaces:

   ```yaml
     nebula:
       image: docker:cli
       container_name: nebula
       restart: unless-stopped
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
       entrypoint: ["sh", "-c", "apk add -q --no-cache bash curl && curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/inject-docker.sh | bash -s -- auto --watch"]
   ```

   > ⚠️ Indentation matters: `nebula:` must be **aligned** with `jellyfin:` (or your other apps' names).

4. Save the file and, in a terminal in that same folder, run:
   ```bash
   docker compose up -d
   ```
5. Reload Jellyfin/Emby with **Ctrl + F5**. Done!

#### 🧭 With Portainer

1. Open Portainer → **Stacks** → **＋ Add stack**.
2. In **Name** type `nebula`.
3. In the big box (**Web editor**) paste this as is:

   ```yaml
   services:
     nebula:
       image: docker:cli
       container_name: nebula
       restart: unless-stopped
       volumes:
         - /var/run/docker.sock:/var/run/docker.sock
       entrypoint: ["sh", "-c", "apk add -q --no-cache bash curl && curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/inject-docker.sh | bash -s -- auto --watch"]
   ```

4. At the bottom, click **Deploy the stack**.
5. Reload Jellyfin/Emby with **Ctrl + F5**. Done!

**To remove it:** in Portainer, delete the `nebula` stack. With the file, delete those lines and run `docker compose up -d --remove-orphans`. Then paste the [remove the carousel](#-removing-the-carousel) command to clean up Jellyfin/Emby.

<details>
<summary>🤓 For the curious: what each line means</summary>

- `image: docker:cli` → an official, very small Docker image.
- `container_name: nebula` → the name you'll see in your container list.
- `restart: unless-stopped` → starts on its own when you reboot the server.
- `volumes: …docker.sock…` → lets it "see" your other containers so it can put the carousel inside Jellyfin/Emby. That's why you don't need to tell it their names.
- `entrypoint: …` → on start, downloads the installer from this repository and keeps checking every 10 minutes.

Want it to apply the theme too? Add these lines below `restart:`, with your API key (only for the server you have):
```yaml
    environment:
      - JELLYFIN_API_KEY=your_key
      - EMBY_API_KEY=your_key
```
</details>
</details>

<details>
<summary>🎁 Extra: let it apply the theme too</summary>

With your API key, the installer also pastes the theme line into "Custom CSS" (only if it isn't there yet; it never deletes what you have):

1. Create a key: Jellyfin → *Dashboard → API Keys → ＋* · Emby → *Dashboard → API Keys → New*.
2. Paste the command like this, with your key (only for the server you have):
   ```bash
   curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh | JELLYFIN_API_KEY=your_key EMBY_API_KEY=your_key bash
   ```
3. Optional, Jellyfin only: add `NEBULA_OPTIONS=acento-coral,cabecera-minima` before `bash`.
</details>

### 🎛️ Customizing the carousel

Configured from the **same "Custom CSS code" box**, below the theme lines. Only add what you want to change:

| Setting | What it does | Default |
|---|---|---|
| `--nb-hero-count` | How many titles are shown (`0` = no carousel) | `8` |
| `--nb-hero-interval` | Seconds per slide (`0` = doesn't auto-advance) | `8` |
| `--nb-hero-source` | Where titles come from: `recent` · `toprated` · `random` · `favorites` (each user's favorites) | `recent` |
| `--nb-hero-types` | `"Movie"`, `"Series"` or both | `"Movie,Series"` |
| `--nb-hero-library` | Only these libraries, by name: `"Movies"` or `"Movies,Anime"` | all |
| `--nb-hero-days` | With `recent`: added in the last N days (`0` = no limit) | `120` |
| `--nb-hero-unwatched` | `1` = only things you haven't watched yet | `1` |
| `--nb-hero-logo` | `1` = only titles with a logo · `0` = also without (shows the name as text) | `1` |
| `--nb-hero-overview` / `-genres` / `-rating` | Show overview / genres / rating (`1` yes, `0` no) | `1` |
| `--nb-hero-buttons` | "Play now" and "More info" buttons | `1` |
| `--nb-hero-play` | `1` = "Play now" starts playback · `0` = just opens the item page | `1` |
| `--nb-hero-skip` | User ids **without** the carousel, comma-separated (Jellyfin only) | *(empty)* |
| `--nb-hero-height` | Height on desktop | `min(68vh, 640px)` |
| `--nb-hero-height-mobile` | Height on mobile | `62vh` |

**Examples** (copy the one you like):

```css
/* The 10 top-rated from the "Movies" library, changing every 12 seconds */
:root { --nb-hero-count: 10; --nb-hero-source: toprated; --nb-hero-library: "Movies"; --nb-hero-interval: 12; }
```

```css
/* Random series only, no overview and shorter */
:root { --nb-hero-types: "Series"; --nb-hero-source: random; --nb-hero-overview: 0; --nb-hero-height: 50vh; }
```

```css
/* Each user's favorites (even if already watched) */
:root { --nb-hero-source: favorites; --nb-hero-unwatched: 0; }
```

> Just want to hide the carousel for a while without uninstalling it? Paste the contents of [Hide carousel](opciones/sin-carrusel.css) after the theme CSS.

### 🧹 Removing the carousel

For a plugin install, delete the Nebula script in the plugin. For a manual install, remove the script tag you added from `index.html` and remove the carousel JavaScript file you copied into the web folder. Save and reload.

If you installed the upstream watcher through Compose or Portainer, remove its `nebula` service or stack first. Then run the upstream uninstaller on the same host, with root privileges:

```bash
curl -fsSL https://raw.githubusercontent.com/nemesbak/jellyfin-nebula/main/install/nebula.sh | sudo bash -s -- --uninstall
```

If you're already root, omit `sudo` but keep `-s -- --uninstall`. This removes the watcher and the upstream carousel from **all Jellyfin and Emby installations it detects on that host**. It leaves Custom CSS untouched.

---

<div align="center">

Made with 💜 for the Jellyfin community · [MIT](LICENSE) License

If you like it, ⭐ star the repository — it really helps!

</div>
