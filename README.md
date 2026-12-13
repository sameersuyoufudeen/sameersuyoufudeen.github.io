# sameersuyoufudeen.github.io

My personal portfolio, live at **[sameersuyoufudeen.github.io](https://sameersuyoufudeen.github.io)**.

I'm an AI governance and AI talent consultant in Dubai. Since 2024 I've been building specialist AI, data and technology teams for UAE clients, and from 2027 I'm moving into AI governance consulting. This site tells that story like a short film across six pages, and it's also one of my vibe coding projects: built with AI, reviewed and tested by me before it goes live.

## What's on the site

| Page | What it covers |
|---|---|
| `index.html` | Home, with a short opening sequence |
| `about.html` | Who I am and the companies I work with |
| `journey.html` | My timeline, from aeronautical engineering to AI governance |
| `projects.html` | Vibe coded apps, how my practice compares with the standards, my AI inventory, and early data projects |
| `vision.html` | What I've learned about governing AI, and where I'm heading |
| `contact.html` | How I can help, and how to reach me |
| `resume.html` | My resume, with a PDF download |
| `nexon-ev.html` | Interactive revisit of my 2021 Nexon EV owner survey |
| `demo/assessment/` | Safe demo of my candidate assessment platform (sample questions, sends nothing) |
| `card/` | My digital business card |

## How it's built

- Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies to install.
- Fonts: Newsreader (Google Fonts) and Switzer (jsDelivr).
- Shared styles live in `site.css` and shared behaviour in `site.js`: the page transitions, gold glitter, 3D cards, mobile menu and scroll-back navigation.
- Hosted on GitHub Pages straight from the `main` branch. `.nojekyll` tells Pages to serve the files as they are.

## Running it locally

```bash
git clone https://github.com/sameersuyoufudeen/sameersuyoufudeen.github.io.git
cd sameersuyoufudeen.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000. Use a local server rather than opening the files directly, because the logos use CSS masks that browsers block on `file://` pages.

## How changes go live

1. Changes are made with AI assistance (Claude).
2. Before anything is published, every page is checked at phone (390px) and desktop (1440px) widths for layout, broken links and console errors.
3. I review the result myself, then it's committed to `main`, and GitHub Pages redeploys in a minute or two.

There are no automated tests yet. That's a known gap, and it's listed on the Projects page.

## Privacy and accessibility

- No analytics, tracking scripts or cookies. The site only uses the browser's session storage to keep page transitions and scroll position smooth, and that's cleared when the tab closes.
- No candidate or client data is published. Survey data on the Nexon EV page was anonymised before analysis.
- Motion is turned down for visitors who set "reduce motion" on their device, and everything works with a keyboard.

## Licence

The code is MIT licensed. The written content, photos, resume and data are mine and aren't covered by that licence. Client logos belong to their owners. See [LICENSE](LICENSE) for details.

## Contact

[LinkedIn](https://www.linkedin.com/in/sameersuyoufudeen) or sameermusaliar@gmail.com
