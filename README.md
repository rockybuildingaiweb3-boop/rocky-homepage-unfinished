# Rocky Babcock — Personal Portfolio

A personal portfolio and creative development showcase for Rocky Babcock. The project combines editorial typography, botanical imagery, atmospheric particle systems, interactive project presentation, and a technology-focused skills experience.

## Project guides

| If you want to… | Start here |
| --- | --- |
| Trace the opening, navigation, rendering and fallbacks | [项目维护指南 · Runtime and architecture](docs/MAINTENANCE.md) |
| Update projects, availability, contact links, images or Skills | [内容维护与发布 · Content and release](docs/MAINTENANCE.md#content) |
| Review the current experience and prioritize design work | [设计优化路线图 · Design roadmap](docs/DESIGN_ROADMAP.md) |
| Contribute or refactor | [Agent and contributor guide](AGENT.md) |

The two Chinese guides distinguish current behavior from proposed changes. The site is a static, client-rendered application. Its content comes from the repository. Local development requires no CMS, API key or environment file.

## Overview

The site is organized as a single-page portfolio with four primary areas:

- **Opening** — *One rose among a million stars.* A real rain-dappled rose sits inside a brass dial above the lake. The pen's final glint lands on a droplet before the signature and dial settle into the garden. Drag the paper boat to revisit a moment. Pause to study the rose or change languages. Switching tabs also pauses the sequence. [Replay once](https://rocky-homepage-unfinished-lovat.vercel.app/?intro=replay&lang=en).
- **Home** — an engraved gold dial settles behind the signature as the night sky gives way to a watercolor garden above a lake. The artwork has distinct wide, square and portrait compositions. Select the moon to see the same flowers under the Milky Way, or the sun to bring back daylight. Scroll slowly to watch the light sink below the horizon. Open the sealed envelope to read a [letter from Rocky](src/data/site/gardenLetter.ts) in English or Chinese. The seal lifts on hover or keyboard focus. A night rose fills the facing page on a wide screen and sits above the letter on a phone. The letter links to [Rocky Blog](https://imrocky.cv/) and to two readings in Studio in the selected language. A perforated gallery ticket changes from plum to ivory at night. Hover or focus it to see a miniature of the current exhibit on the stub.
- **Studio** — five paper sculptures share a dial in the night sky. The visible sculpture gets the first full-resolution transfer. Drag towards another work to request that one next. On a slow connection, the miniature holds its place until the full print arrives. If neither image arrives, a drawing and numbered stops keep the gallery usable. Drag slowly to preview a neighbour. Release before halfway to return, or flick to turn the page. Follow the gold star around the dial with the arrow keys, or jump straight to a miniature. Preview each work and its stack in **Project index**. Move between plates with Up, Down, Home and End, then press Enter to read. **Copy link** opens the selected edition in a new visit, for example [Rocky Blog in English](https://rocky-homepage-unfinished-lovat.vercel.app/?lang=en&work=rocky-blog#studio). Open a work or use the project index for the illustrated story in English or Chinese. Select an underlined technology to explore Skills and return to the same place in the story. Rocky Blog links to two readings per language. Try the Book or Airy layout on the introductions, or open Parallel text to read both languages together. Hover or focus an essay title to see rain or a signature on the cover.
- **Paper study** — turn over the illustrated cover to see the paper sculpture again. A gold line marks a different detail in each of the five works. Use the arrows to browse all five studies, or choose **Cover** to return to the illustration. The reading position, Book or Airy layout and Parallel text setting survive a round trip to another work within this page. Reloading clears these reading choices.
- **Skills & practice** — browse [eight areas of practice](src/data/practice.ts), including forward deployed engineering, coding agents, languages and university studies in finance. Follow links into Studio and close a work to return to your place. The orbit brings together 55 engineering tools and 121 AI topics. Open **Skill index** for search, discipline filters and three six-step guides. Press `/` while its button is in view to search. On a direct `#skills` visit, the search field accepts input before the app finishes loading. Type **React** and press Enter. Cycle through four matching works or follow a related technology. Use **Back to results** to resume at the selected entry. Search **RAG** and choose **Join path** to read the six steps of building a retrieval app. On phones, swipe the map sideways or use the arrows to browse 28 groups while the eight main marks stay in place. [Skills review](docs/EXHIBITION_LOG.md#phase-three-four).
- **Contact** — the lake returns at night, with a lit observatory on the shore. Email Rocky directly, copy the address or write a bilingual [postcard](src/components/layout/Postcard.tsx). The subject line previews your chosen topic and any work you attach. The postcard hands a short note to the visitor’s email app for review and sending. Closing the card keeps the draft in memory until the page is reloaded. The colophon links to Rocky Blog, the GitHub profile and the site repository. The compass returns to the garden.

The [RB monogram](public/assets/imgs/rb-monogram.svg) returns to Home from the masthead and footer. Four numbered chapters sit above the desktop layout. On phones, open the menu beside the waveform to see the illustrated contents page. Escape returns to the menu button.

The night chapters share a starfield and two lunar engravings. A grain texture and a custom pointer carry through the page.

Use **Audio** to play or pause. The arrow next to it and the record in a project toolbar open the same [Listening Room](src/components/layout/ListeningRoom.tsx). Each recording has its own illustrated jacket and label. Pick one of three recordings, seek on the waveform or let the current track finish in silence with **Stop after track**. Esc returns to the same paragraph. A new session can browse the sleeve or cue a passage without requesting any audio. Playback pauses in a hidden tab. A manual pause persists on return, even when animation frames have stalled. The Listening Room announces the track name and playback state together. The same tab remembers the selected track, playback preference, volume and repeat setting when session storage is available.

## Technology Stack

| Area | Technology |
| --- | --- |
| UI | React 19, TypeScript |
| Build tooling | Vite 6 |
| Styling | Tailwind CSS 4, project-specific CSS |
| 3D / rendering | Three.js, React Three Fiber |
| Motion | Motion |
| Device capability detection | detect-gpu |
| Technology marks | tech-stack-icons, simple-icons, local SVG assets |
| Package manager | Bun 1.4.4 |

## Getting Started

### Requirements

- [Bun](https://bun.sh/) **1.4.4** (the version declared by `package.json`).
- Node.js on your PATH for tooling and the Node test runner. Node 24 was used for the baseline. The locked React plugin supports Node `^20.19.0 || >=22.12.0`.
- A modern browser with WebGL support for the full visual experience. The application also contains a 2D starfield fallback.

### Install

```bash
bun install --frozen-lockfile
```

Use the tracked `bun.lock`. Leave the existing `package-lock.json` untouched when working on documentation, content or design.

### Run locally

```bash
bun run dev
```

Vite serves the application on `http://localhost:3000` by default. Use the URL printed by Vite if that port is occupied.

- The opening photograph is [A single red rose covered in water droplets](https://unsplash.com/photos/a-single-red-rose-covered-in-water-droplets-o919sDqltcs) by Mohadeseh Az, used under the [Unsplash License](https://unsplash.com/license). The site serves a local 1600 × 1800 WebP.
- Open `/` in a fresh tab for the rain-covered rose, the B 612 dedication and the handwritten signature. The first visit starts in English in every browser locale. Choose **中文** beside **Skip intro** to change languages mid-stroke. The site remembers your choice when storage is available. Links with `?lang=en` or `?lang=zh` set the language for that visit without changing the saved preference. Watch the paper boat leave the timeline and float onto the lake. With uninterrupted playback the dial, ink and boat settle into Home after about 6.6 seconds. Reduced motion shows a still for 0.9 seconds.
- To revisit a brushstroke, drag the boat with a finger or mouse. Release to resume if the opening was playing. With the timeline focused, arrow keys pause and step through it. Home and End jump to the first and last poses. Space plays or pauses. [Opening and Home review](docs/EXHIBITION_LOG.md#phase-three-two).
- During startup, the first RB mark already accepts **Skip intro** or Esc. A skip bypasses the animation and leaves the portfolio free to finish loading. Use `/?intro=replay` to see the opening once in a returning tab. Chapter links and `?autostart=1` take precedence.
- Finish the opening, select **Skip intro** or press Esc to go straight to Home on subsequent loads in this tab. **Replay intro** on Home plays it once without changing that preference.
- Open `/?autostart=1` to jump straight to Home for layout checks. Preloading still runs. Always check the normal entry separately after changes to loading, motion or fonts.

### Build and preview

```bash
bun run build
bun run preview
```

The production build runs Skills validation before Vite and writes `dist/`. Run `bun run test` and `bun run lint` separately for the complete checks. Deploy `dist/` at the site root so `/assets/` and `/videos/` resolve. [vercel.json](vercel.json) contains the catch-all rewrite. See the [release checklist](docs/MAINTENANCE.md#release) for browser checks.

## Project Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the Vite development server on port 3000. |
| `bun run test` | Run Skills validation, icon validation, and the Node test suites. |
| `bun run lint` | Run the TypeScript compiler with `--noEmit`. |
| `bun run build` | Validate Skills data, then create the production build. |
| `bun run preview` | Preview the production build locally. |
| `bun run clean` | Remove generated build output and the configured generated server file. |
| `bun run validate:skills` | Run the Skills dataset and layout validation. |
| `bun run validate:icons` | Validate icon resolution and local SVG assets. |
| `node --import tsx scripts/rosePrint.ts --check` | Check the smaller rose against the master. Omit the flag to regenerate it. |
| `bun run optimize:flower` | Regenerate the legacy loader-flower.webp from the fallback PNG. The opening selects a separate 800 px or 1600 px print of b612-rose.webp. |

`bun run test` currently includes:

1. `scripts/validateSkills.ts`
2. `scripts/validateIcons.ts`
3. `src/features/skills/livingOrbitEngine.test.ts`
4. `src/features/scroll/performanceOptimization.test.ts`
5. `src/features/audio/audioManager.test.ts`

The validation scripts check the Skills and icon registries in addition to the unit tests. Keep these checks in the default test command when changing the project configuration.

## Repository Structure

```text
.
├── public/
│   ├── assets/                 # Images, audio and icons
│   └── videos/                 # Skills planet loop
├── docs/                       # Maintenance guide and proposed design work
├── scripts/                    # Build-time validation and asset utilities
├── src/
│   ├── components/
│   │   ├── ceremony/           # Opening ceremony visual components
│   │   ├── layout/             # Global shell, navbar, footer, loader
│   │   ├── sections/           # Home and Skills section composition
│   │   ├── skills/             # Skills visualization and logo presentation
│   │   ├── studio/             # Project gallery and its rendering systems
│   │   └── ui/                 # Shared visual systems, including the starfield
│   ├── data/                   # Site metadata, Skills data, Studio projects
│   ├── features/               # Domain logic and reusable feature behavior
│   │   ├── audio/
│   │   ├── cursor/
│   │   ├── device/
│   │   ├── scroll/
│   │   └── skills/
│   ├── hooks/                  # React hooks for application-level behavior
│   ├── pages/                  # Page composition
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── bun.lock
├── tsconfig.json
└── vite.config.ts
```

### Application composition

- `src/main.tsx` mounts the React application.
- `src/App.tsx` coordinates device capabilities, asset preloading, and the application shell.
- `src/components/layout/GlobalShell.tsx` hosts persistent visual systems and the opening loader.
- `src/pages/HomePage.tsx` composes the Navbar, Home, Studio, Skills, and Footer areas.
- [Opening styles](src/components/ceremony/ceremony.css) and [Home styles](src/components/sections/garden.css) share [the dial](src/components/ceremony/CelestialDial.tsx) and [signature paths](src/components/ceremony/signatureGeometry.ts).
- Skills keeps its section and atmosphere mounted. The [search field](src/components/skills/SkillSearch.tsx) ships with the page. Opening and Home can render before the orbit and [search results](src/components/skills/SkillIndex.tsx) load. In production, `#skills` preloads the [catalogue](src/components/sections/SkillCatalogue.ts) and its shared text. On other routes these wait for navigation or proximity. Block `LivingOrbitStage` during testing to verify that search and the return trip to a project still work.
- Test [early entry](index.html) by holding the entry script and pressing Escape. The decoded painting should appear under the RB dial and request one responsive lake layer. [The starfield](src/components/ui/ParticleBackground.tsx) stays mounted with continuous rendering paused behind the opening and full garden. Scroll down, visit Skills and return to verify both star counts and the pause. See the [round 19 measurements](docs/EXHIBITION_LOG.md#round-19), [round 20 comparison](docs/EXHIBITION_LOG.md#round-20) and [module review](docs/EXHIBITION_LOG.md#phase-three).
- Drag a print, switch away, wait a moment and release. The next intentional click or Enter should open the correct work. With the journal and Listening Room stacked, close one sheet at a time and watch the starfield resume only after both close. Shift plus Left or Right moves ten seconds without starting playback. In Skill index, use Down from search, Home and End in results, and Up from the first match to edit the query.
- [GardenArtwork](src/components/sections/GardenPlate.tsx) selects one of three paintings. Match its media queries with the [preloads](index.html) and [vein overlays](src/components/sections/garden.css). Test the leaf edges, horizon and title after rotation. The name and garden navigation use local Latin subsets of Cormorant Garamond under the [SIL Open Font License](public/assets/fonts/Cormorant-OFL.txt).
- The [garden letter](src/components/sections/GardenLetter.tsx) uses a native dialog. Escape restores focus to the envelope. Check the Blog shortcuts in both menus, both languages of the letter and the handoff to the Rocky Blog reading list, including the return from Skills. Keep the [petal highlights](src/components/sections/GardenPlate.tsx) aligned with the watercolor at both desktop and portrait crops.
- [Studio](src/components/studio/StudioSection.tsx) centres one work at a time. Test the wrap between the first and last works, the index and the [bilingual stories](src/data/studioStories.ts). Open a copied link in a fresh tab and close the story. The same cover should be in focus. Deny clipboard access and check that the selected URL can be copied by hand. Test Home, End, Tab, Enter, arrow keys, Esc and the reduced-motion path. Test the [study captions](src/data/plateStudies.ts) in both languages at 320 px and in landscape. Block the study chunk and check the original description. Block the images and check the engraving. Keep [project links and readings](src/data/studioProjects.ts) aligned with their actual destinations.
- `src/data/` contains project and Skills datasets plus availability metadata. Hero copy, social destinations and email also live in components. See the [editing map](docs/MAINTENANCE.md#content).
- `src/features/` contains reusable feature logic that should remain independent of presentation where practical.

## Assets

Static assets are served from `public/` and referenced by URL paths such as `/assets/imgs/...` and `/videos/...`. Before replacing or removing an asset, inspect both direct references and dynamic lookup paths. Keep image fallbacks and theme-specific icon variants when they are still used by the UI.

The Skills build reads the public SVG catalog from [Tech Stack Icons](https://www.npmjs.com/package/tech-stack-icons) by Eugenio Ciccale (MIT). [Vite](vite.config.ts) keeps the dark variant of each registered package icon. Register new keys in [iconResolver.ts](src/components/skills/iconResolver.ts). Concepts use Lucide icons via React Icons. The [observatory painting](public/assets/imgs/observatory.webp) is an original AI-generated nocturne. The [postage stamp](src/components/layout/postcard.css) reuses the letter’s illustrated rose. The [five new prints](public/assets/imgs/editions/) are original AI-generated artwork for the letter, seal and record jackets. The opening retains its photographic rose. The original [planet loop](public/videos/skills-bg.webm) uses a still frame when motion is reduced or playback fails.

## Development Notes

- Preserve the existing visual identity and interaction language. This is an established portfolio, not a blank starter template.
- Prefer small, reversible changes over broad rewrites.
- Keep pure algorithms and deterministic calculations in framework-independent feature modules when practical.
- Treat animation loops, observers, media listeners, timers, and event handlers as resources that require explicit cleanup.
- Respect `prefers-reduced-motion`, page visibility, and device capabilities in animation-heavy systems.
- Verify the main views—Home, Studio, Skills, and Footer—after changes that affect shared layout, rendering, or motion.

See [`AGENT.md`](./AGENT.md) for repository-specific instructions for AI coding agents and contributors.
