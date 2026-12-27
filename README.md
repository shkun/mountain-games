# Mountain Games
Learning games for kids and families, made for a TV browser and a remote. One to six players take turns.

Games so far, each with five levels that get harder:
- **Where Am I?** more than 50 landmarks, and more every day
- **Flags of Countries** 170 flags
- **Country Capitals** nearly 160 countries, asked two or three ways
- **US State Capitals** all 50 states, on a map, asked three ways
- **Car Logos** 64 makers
- **Company Logos** more than 350 brands

## Preview on your computer or TV
Run `node preview.js`, then open the address it prints. The TV address works when both are on the same Wi-Fi. Without Node, open `site/index.html` in a browser on your computer.

## Controls
Arrows move, OK/Enter picks, Back opens the menu, and 1 to 4 pick an answer. A mouse, a pointer remote or touch works too.
Music can be switched on or off on the home page and in the menu. The menu also has switches for sound effects and the timer. One unfinished game is saved in the browser.

## Rules
A right answer earns 10 to 50 points depending on the level, or half on the second try after a clue. A right first try also earns a speed bonus: for a 10-point question, 6 extra in the first 5 seconds, then one less every 5 seconds down to 1. The bonus grows with the level (up to 30 on a 50-point question), and there is none with the timer off. The timer gives 30 seconds, then 15. Every player gets the same number of questions, so the length depends on the number of players.

The TV remembers when each question was last shown. New ones come first, and nothing repeats until its level has run out. After that, the ones shown longest ago come back first.

From level 3 on, wrong answers for capitals are more and more often other cities of the same state or country: one in level 3, two in level 4 and three in level 5.

## Files
Plain HTML, CSS and JavaScript in `site/`, with no build step and no server code.
- `core/rules.js`: turns, points, difficulty and answer choices
- `core/app.js`: the home page and the screens every game shares
- `core/data.js`: fetches the questions
- `data/`: the questions for each game
- `core/remote.js`, `core/sound.js`, `core/store.js`: remote control, sound and music, saving
- `games/list.js`: the list of games on the home page
- `games/<name>/`: one folder per game

## Questions
The questions live in `site/data/`, one JSON file per game, separate from the code. The app fetches the file each time a new game starts, so a change reaches every TV without changing the app. If the file can't be fetched or is damaged, the TV uses its last good copy, then the copy shipped with the app. A saved game keeps the questions it started with.

After editing a file by hand, run `npm run data`, then `npm test`. To serve the questions from somewhere else later, change `MG.dataUrl` in `games/list.js`.

### Daily refresh
`.github/workflows/refresh-data.yml` runs `npm run refresh` every day. Each run:
- checks every country and state capital against Wikidata
- adds up to three new flags, three new capitals and fifteen new landmarks with photos
- adds photos of landmarks that so far only had a drawing, as one more version of the picture

Anyone can edit Wikidata, so nothing is taken from it alone. Countries and capitals must match a second source ([world-countries](https://github.com/mledoze/countries)), and a landmark must match the title of its English Wikipedia article. Clues and facts are built from checked values, never copied as free text. Photos need a free licence, and the maker's name is shown. If anything looks wrong, nothing is saved. Lines marked LOOK AT in the run's summary need a person.

Logos are not refreshed, because open sources only hold some of them and they are trademarks. Hand-written clues and facts are kept.

## Add a game
1. Make a folder in `site/games/` with a `tile.svg` and a `game.js`. `games/flags/game.js` is the one to copy. Keep the code inside a function, as it does, so names can't clash.
2. Put the questions in `site/data/<name>.json` and run `npm run data`.
3. Add an entry to `site/games/list.js`.

The question file has five `levels`, each with a `name`, `points` and at least six `items`. The game gives `MG.define` these small functions: `key` (what makes an answer unique), `group` (what makes two answers look alike), `label` (button text), `answer` (words after "You found"), and `image` (a picture file) or `draw` (canvas). `ask` is the question (text, or a function if it names the item). Optional: `title` puts a name on the picture, and `still: true` means a drawing doesn't move. Add `looks: 2` or more if the picture has different versions: the version number is passed to `image` and `draw`, and the app never shows the same one twice in a row for an item. Where Am I has 12,000: `scenes.js` lists the settings, plants and people that suit each landmark, and the version number picks a new mix of them, with a new camera, light and layout, every time a place comes up. Photos show about one time in three for places that have them. Games must not share pictures. Each item needs an `id`, a `clue` and a `fact`. The tests check new games automatically.

## Tests
`npm test` (Node 22) checks the rules, questions and pictures. It also rejects code and styles that older TV browsers can't run.

`npm run test:browser` plays the app in a real browser with remote-control keys. The first time, run `npm install` and `npx playwright install chromium`.

## Hosting
Everything is static, uses relative paths and loads nothing from other websites. Any web host or content delivery network can serve `site/`, from as many places as needed. Scores and settings stay in each player's browser.

## Credits
Flag pictures are from [country-flags](https://github.com/hjnilsson/country-flags) (public domain) and [country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT, see `licenses/`). The world map is from Natural Earth (public domain) through [world-atlas](https://github.com/topojson/world-atlas) (ISC licence), with simplified borders. The US map comes from Census Bureau data through [us-atlas](https://github.com/topojson/us-atlas) (ISC licence). Logo shapes are from [Simple Icons](https://simpleicons.org) (CC0), shown in one colour. The logos are trademarks of their owners, who have no connection with this app. Review their use before any wide public launch. The Fredoka font is under the Open Font License, in `site/fonts/OFL.txt`.
