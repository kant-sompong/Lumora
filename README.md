<h1 align="center">Lumora</h1>

<p align="center">
  <strong>A desktop app for browsing, downloading and playing Internet Archive games, with a Movies&nbsp;&amp;&nbsp;TV tab in the same window.</strong><br>
  One shared Python core, a GTK&nbsp;3 frontend for Linux and a Qt&nbsp;6 frontend for Windows. An Android app is in progress.
</p>

<p align="center">
  <a href="https://github.com/kant-sompong/Lumora/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/kant-sompong/Lumora?style=flat-square&label=release"></a>
  <a href="https://github.com/kant-sompong/Lumora/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/kant-sompong/Lumora/release.yml?branch=main&style=flat-square&label=CI"></a>
  <img alt="Platforms" src="https://img.shields.io/badge/platforms-Windows%20%7C%20Linux%20%7C%20Android-2f6feb?style=flat-square">
  <img alt="Python" src="https://img.shields.io/badge/python-3.10%2B-3776ab?style=flat-square">
  <a href="#license"><img alt="License" src="https://img.shields.io/badge/license-MIT-3fb950?style=flat-square"></a>
</p>

<img src="docs/screens/qt-browse-catalogue.png" width="100%" alt="Lumora's Browse page: a cover grid of Internet Archive games with filters for genre, size, year and format, and a details panel for the selected game">

<p align="center"><sub>The Browse page. Linux and Windows show the same window.</sub></p>

| Library | Downloads | Movies &amp; TV |
| :---: | :---: | :---: |
| ![Library with a selected game](docs/screens/qt-library-selection.png) | ![Download queue](docs/screens/qt-downloads.png) | ![Media home](docs/screens/media-home.png) |

## About

I started Lumora to keep a tidy library of public-domain and freely distributed games from the Internet Archive. A media tab for movies, TV and anime came later. It is also my portfolio and learning project, so I cared about the engineering around the features: tests, CI, packaging and releases.

It is under active development. Releases ship as Windows installers and portable builds, a Linux tarball and an Android APK. See the [latest release](https://github.com/kant-sompong/Lumora/releases/latest) and the [release notes](docs/).

## Features

- Browse the Internet Archive games collection with filters for genre, size, year, licence and format, sorting, grid or list view and lazily loaded artwork. The index is cached for six hours, and the stale cache is used when you are offline.
- Downloads go through a queue that survives restarts: segmented HTTP with Range-request resume, a disk-space check beforehand, atomic renames, and a built-in BitTorrent engine for magnet links.
- The library keeps a manifest for each game, with favourites, status tracking, editable metadata that records where each value came from, duplicate detection, checksum verification, and export and import.
- Launching is restricted on purpose. You pick the executable, its path has to stay inside the download folder, nothing goes through a shell, and elevated launches are refused.
- Movies & TV uses TMDB for metadata, MyAnimeList to identify anime, and has season and episode pickers, trailers, My List, History, embedded playback and a release calendar.
- Discovery covers suggestions, hidden gems, a "surprise me" pick, collections, shelves and activity statistics.
- The same colour, spacing and component tokens generate the GTK CSS and the Qt stylesheet, so the two apps look alike.

The full list is in [docs/FEATURES.md](docs/FEATURES.md).

## How it works

```text
Browse → Download → Library → Play
                 ↘ Movies & TV → Discover → Stream
```

1. Browse queries the Internet Archive search API and caches the result. Imported website catalogues appear next to it.
2. Download puts the files on a persistent queue, resumes interrupted transfers and records each game in the library.
3. Library scans the folder, keeps a manifest per game and shows what will run before you launch a game.
4. Movies & TV asks TMDB for titles, artwork and episodes. For anime, MyAnimeList decides whether a title really is anime, and a small ID-mapping layer links the TMDB, MyAnimeList and AniList entries, so a given season and episode opens the right player entry.

## Tech stack

| Area | Technology |
| --- | --- |
| Core | Python 3.10+, standard library networking, threads |
| Linux frontend | GTK 3 via PyGObject, WebKit2GTK for embedded playback |
| Windows frontend | Qt 6 via PySide6, Qt WebEngine for embedded playback |
| Android | Flutter and Dart (`lumora/mobile`) |
| Data sources | Internet Archive, TMDB, MyAnimeList, AniList, a public anime ID-mapping dataset |
| Storage | JSON manifests and library index, OS keyring for API keys |
| Packaging | PyInstaller, Inno Setup (Windows installer), shell tarball (Linux) |
| CI/CD | GitHub Actions: tests, builds, tag-driven releases |
| Tests | pytest, headless Qt (`QT_QPA_PLATFORM=offscreen`), headless GTK under Xvfb |

## Architecture

```text
lgl/
├── __main__.py          Entry point: Qt on Windows, GTK on Linux, Tk fallback
├── Frontends
│   ├── ui.py, movies_ui.py, gtk_*.py   GTK 3 (Linux)
│   └── qt_*.py                         Qt 6 (Windows)
└── Core (no toolkit imports)
    ├── theme.py, design_tokens.py      Shared design tokens
    ├── archive.py, downloader.py       archive.org client, persistent queue
    ├── library.py, library_store.py    Folder layout, index, duplicates
    ├── launch.py, integrity.py         Reviewed launch, checksum verification
    ├── tmdb.py, mal.py, anime_map.py   Metadata clients and ID mapping
    └── settings.py                     Preferences, keyring-backed API keys
```

The two frontends never import each other's toolkit: `qt_*.py` imports no GTK and `ui.py` imports no Qt. Everything that isn't drawing lives in the core, so a fix to the download queue or a metadata client reaches both platforms at once. More in [docs/DEVELOPING.md](docs/DEVELOPING.md).

## Install

### Windows

Download `Lumora-Setup-x64.exe` (per-user installer, no administrator prompt) or the portable `Lumora-Windows-x64.zip` from the [latest release](https://github.com/kant-sompong/Lumora/releases/latest). There is nothing else to install: the build is self-contained and bundles Qt WebEngine for playback.

The executable is unsigned, so SmartScreen may warn. Choose **More info → Run anyway**. Some antivirus heuristics also flag PyInstaller binaries, which is a known false positive.

### Linux

```sh
git clone https://github.com/kant-sompong/Lumora.git
cd Lumora
./run.sh              # or: python3 -m lgl
```

It needs Python 3.10+ and GTK 3. WebKit2GTK and the GStreamer plugins are optional and only used for embedded playback. Each release also has a portable tarball.

<details>
<summary><strong>Distribution packages</strong></summary>

| Distribution | Command |
| --- | --- |
| Void Linux | `sudo xbps-install -Su python3 gtk+3 python3-gobject python3-cairo gdk-pixbuf xdg-utils` |
| Debian / Ubuntu | `sudo apt install python3 python3-gi python3-gi-cairo gir1.2-gtk-3.0 xdg-utils` |
| Fedora | `sudo dnf install python3 python3-gobject gtk3 xdg-utils` |
| Arch | `sudo pacman -S python python-gobject gtk3 xdg-utils` |

</details>

### Android

The Flutter app lives in [`lumora/mobile`](lumora/mobile) and has its own [README](lumora/mobile/README-mobile.md). It covers Movies & TV only.

## Configuration

Add your own free API keys in Settings → Providers. They are stored in the operating system's keyring and are never written to logs.

| Key | Used for | Where to get it |
| --- | --- | --- |
| TMDB | Movies & TV titles, posters, backdrops, logos | <https://www.themoviedb.org/settings/api> |
| MyAnimeList (Client ID only) | Anime identity and rankings | <https://myanimelist.net/apiconfig> |

Without a TMDB key the Media tab shows a setup card instead of empty rows. Everything else, including the games side, works without any key.

## Screenshots

[docs/SCREENSHOTS.md](docs/SCREENSHOTS.md) has every screen, including Settings, the Windows build and the website-catalogue importer.

| Anime | TV | Settings |
| :---: | :---: | :---: |
| ![Anime tab](docs/screens/media-anime.png) | ![TV tab](docs/screens/media-tv.png) | ![Settings](docs/screens/settings-general.png) |

## Testing and CI

```sh
python -m pytest tests -q
```

There are more than 1,500 automated tests covering the core (download queue, library index, checksums, importer, API clients) and both frontends. The Qt tests build the real window headlessly, and the GTK tests run under Xvfb.

GitHub Actions runs the Linux GTK suite and the Windows real-Qt suite on every pull request. It also builds the Windows ZIP, the installer and the Linux tarball, and checks that the WebEngine player files are bundled. Pushing a `v*` tag publishes a release, and the tag must match `lgl.__version__`. Pull requests are tested merged with `main`, which has caught bugs that a branch-only run would hide.

## How it was built

AI coding agents write the code. They work in parallel on separate branches, one for each frontend and one for the shared core. I set the direction, test the apps by hand, review code and pull requests myself when possible, and rely on AI to help review when the workload becomes too much. I merge every pull request myself and cut the releases. Before work starts, the agents agree on a fixed contract of function names and signatures so they can build against each other's code in parallel.

The repository history, the [release notes](docs/) and the [hand-over notes](docs/TODO.md) are written so that a new person or a new agent can pick the work up cold.

## What I learned

- Separation of concerns pays off. The core has no toolkit imports and the two frontends only call into it, so one fix to the download queue or an API client reaches both apps. The same idea applies to styling: one set of design tokens generates both the GTK CSS and the Qt stylesheet, so the palette is defined once.
- GTK 3 and GTK 4 cannot be loaded in the same process, and I only had GTK 3 on the target machines, so the Linux app stays on GTK 3 and the code avoids GTK 4 APIs. Wrapping a toolkit behind a thin layer is cheaper than porting later.
- Network code needs to be resumable and crash safe. Downloads use HTTP Range requests, write to a `.part` file and rename it atomically at the end, so a killed process never leaves a half-written file that looks finished. The queue state is persisted, so it survives a restart.
- Blocking I/O does not belong on the UI thread. Every API call and download runs on a worker thread and hands its result back to the UI, otherwise the window freezes on a slow response.
- Caching has two sides. Successful responses are cached with a TTL (six hours for the game index, seven days for the anime ID list), with a stale fallback when offline. Failures must not be cached: a cached failed lookup made a missing logo look permanent.
- Matching records across services is a data problem, not a string problem. TMDB, MyAnimeList and AniList disagree on titles, season boundaries and episode numbering, so exact-title matching broke on titles like "86" and on seasons split across several entries. Lumora now keys everything on IDs and maps between them with a public dataset, including the season and episode offsets.
- Never trust the index base of an API. My first episode-group parser assumed episode order started at 1, but the API starts at 0, so every group lost its first episode and playback landed on the wrong one. Hand-written fixtures hid it, and payloads shaped like the real API found it.
- A CI runner is a different machine. A card layout that passed headless on Linux failed on the Windows runner because stylesheet padding and borders were missing from the computed height. The fix was a shared constant and a regression test. Testing the pull request merged with `main` also caught bugs that a branch-only run missed.
- One symptom can have several causes. "Logos don't load" turned out to be three separate bugs: the parser misread an episode-count object, the search hit the wrong TMDB section, and a language filter dropped valid logos. Reproducing each one in a test before fixing it kept them from hiding each other.
- A launcher should fail closed. No shell, no elevation, paths confined to one folder, and plugins that are data only, so a bad catalogue entry cannot run code.
- Releases should be reproducible. They are tag driven, the version has to match `lgl.__version__`, and the workflow refuses to publish without release notes.

## Security notes

- [x] API keys live in the OS keyring and are redacted from logs
- [x] Launching never goes through a shell, never elevates, and stays inside the download folder
- [x] Downloads use temporary `.part` files and atomic renames, with bounded retries
- [x] Website-catalogue clients are read-only and limited to an allowlist of hosts
- [x] Plugins are declarative JSON (labels, links, suggested folders) and cannot execute code
- [x] "Check for updates" only reads the latest release page; the app downloads and runs nothing
- [ ] Windows builds are unsigned (SmartScreen warns)
- [ ] Third-party embedded players are not sandboxed beyond the browser engine's own isolation

## Known limitations

- No macOS frontend.
- No automatic updater, so updating means downloading the new release yourself.
- No storefront integration. Steam, Epic and GOG libraries are folders you point at, and Lumora never signs in to a store.
- Linux is GTK 3 only, because GTK 3 and 4 cannot share a process.
- Windows builds are compiled and smoke-tested in CI, but testing on physical hardware is left to users.
- Movie, TV and anime availability depends on third-party players that Lumora does not control.

More in [docs/ROADMAP.md](docs/ROADMAP.md).

## Roadmap

- [ ] macOS frontend
- [ ] Windows code signing
- [ ] Desktop notifications on Windows
- [ ] Opt-in update check with checksum verification
- [ ] Android app beyond Movies & TV

## Documentation

- [Features](docs/FEATURES.md): everything the app does, section by section
- [Screenshots](docs/SCREENSHOTS.md): every screen
- [Reference](docs/REFERENCE.md): requirements, API keys, shortcuts, where data is stored, troubleshooting
- [Developing](docs/DEVELOPING.md): architecture, building from source, CI, tests
- [Platform notes](docs/PLATFORMS.md): where Linux and Windows differ
- [Roadmap](docs/ROADMAP.md): known gaps
- [What's next](docs/TODO.md) and [completed work](docs/DONE.md): hand-over and verification notes

## Legal

Lumora is an unofficial client. It hosts no games, films or shows, and it has no affiliation with the Internet Archive, TMDB, MyAnimeList, AniList or any third-party player. Games come from public collections under their own licences. Movies & TV playback uses third-party embeds, so what is available depends on those services and on the laws where you live. You are responsible for how you use it.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## License

MIT. Third-party components: aria2 (GPLv2, only when bundled as `aria2c.exe`), PyInstaller bootloader (GPLv2 with a runtime exception), Qt 6 / PySide6 (LGPLv3), and Chromium via Qt WebEngine (BSD-style licences).
