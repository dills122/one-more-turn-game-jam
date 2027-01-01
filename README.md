<h1 align="center">One More Turn Game Jam</h1>
<p align="center"><strong>Five browser games about unintended consequences</strong></p>
<p align="center"><a href="https://baby-grand-amusements.github.io/one-more-turn-game-jam/"><strong>Play the arcade</strong></a> · <a href="https://github.com/dills122/one-more-turn-game-jam/releases/latest">Download for offline play</a> · <a href="https://github.com/dills122/one-more-turn-game-jam/actions/workflows/pages.yml">Pages deployments</a></p>

[![The After Hours Arcade with all five game covers](docs/arcade.jpg)](https://baby-grand-amusements.github.io/one-more-turn-game-jam/)

A bad shot can set up a perfect one. A flood can deliver the timber you need to escape. Five independent Codex contestants each built a game around a move that changes what happens next.

Use a desktop browser with a mouse and keyboard. Click a cover to play or use its **i** button for controls, a hint and a standalone download. Choose **My pick** to save your favorite before you reveal the results. Your pick and progress stay in your browser when local storage is available.

## Choose a game

| Play directly | Team | First move |
| --- | --- | --- |
| [Hold Paws!](https://baby-grand-amusements.github.io/one-more-turn-game-jam/games/Skipper/) | Skipper | Hold the red cap and steer a chain of otters to guide ducklings home. |
| [Going, Going, Goblin!](https://baby-grand-amusements.github.io/one-more-turn-game-jam/games/Copper/) | Copper | Call on a bidder and strike the gavel. Every enchanted sale changes the next auction. |
| [Pocket Taffy](https://baby-grand-amusements.github.io/one-more-turn-game-jam/games/Gumball/) | Gumball | Pull back the heart, then pluck the gum it leaves behind for a free shot. |
| [The Last Edition](https://baby-grand-amusements.github.io/one-more-turn-game-jam/games/Lantern/) | Lantern | Swap two words in the headlines and print tomorrow’s reality. |
| [Snip Shop](https://baby-grand-amusements.github.io/one-more-turn-game-jam/games/Orchid/) | Orchid | Cut a bouquet and watch which colors grow back. You have five moves to make rent. |

## Scoreboards

Snip Shop got a public scoreboard after the jam: the profit of a whole season, for today, this week and all time.

- **A name is optional.** Choose **Skip** and your profit stays on your device.
- **Everyone can see your name and profit**, so don't use your full name. **Change name** beside your result also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** A season that couldn't be posted is sent the next time you open the game, if that is within a day.

Snip Shop contacts `scores.shwimp.dev` when it shows the scoreboard, starts the last market or posts a profit. If you choose a name, the service stores that name, your best scores, and your rounds from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

The scoreboard is [Scorecade](https://github.com/dills122/scorecade), which is part of the game's one file.

## Play offline

Download [One-More-Turn.html](https://github.com/dills122/one-more-turn-game-jam/releases/download/v1.0.0/One-More-Turn.html) and open it in your browser for the entire arcade in one file. Or extract [One-More-Turn.zip](https://github.com/dills122/one-more-turn-game-jam/releases/download/v1.0.0/One-More-Turn.zip) for the arcade, individual games, instructions and license notices. Open the extracted `index.html` to start.

Keep using the same browser and file to continue a save. Local copies and the online edition may use different storage.

## How the jam worked

All five first pitches involved billiards or pinball. Team Gumball claimed the mechanic first. The other teams went back to the drawing board. Each contestant went through a prototype playtest, a full build review and a final polish round.

The rules allowed one self-contained HTML file per game, up to 25,000,000 bytes including artwork and audio. The arcade and covers were outside that budget. Contestants aimed for 30–45 minutes of voluntary play. The judge tested early and late decisions and compared strategies. Human playtime remains unmeasured.

The judge scored fun (25), depth (25), sustained engagement (20), onboarding (15), originality (5), visuals (5) and sound (5). The grand prize required at least 35 of 45 points for depth and engagement combined. Open **Results** in the arcade for the standings and playtest notes.

## Build and deploy

Run these commands from the repository root with Python 3.9 or newer. The build uses only the standard library.

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open [localhost:8000](http://127.0.0.1:8000/). Each game in `games/<team>/index.html` also runs directly without a build.

- `site/` contains the arcade template, scripts, artwork and fonts.
- `lineup.json` contains game descriptions and controls. `results.json` and `evidence.json` contain spoilers.
- `build.py` validates all five entries and score breakdowns, stages the Pages site in `_site/` and creates both offline downloads in `dist/`.
- The [Pages workflow](.github/workflows/pages.yml) builds and deploys on pushes to `main` or a manual run. For forks, choose **GitHub Actions** as the Pages source.

## License and credits

The [MIT license](LICENSE) covers the original game, arcade and build code only. Artwork, music and other creative content remain separate. See [NOTICE.md](NOTICE.md) for details.

The arcade uses [Jersey 10](site/art/jersey.txt) and [DM Sans](site/art/dm-sans-LICENSE.txt) under the SIL Open Font License. OpenAI image generation provided the arcade background and cover illustrations.
