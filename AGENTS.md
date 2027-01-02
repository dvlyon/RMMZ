# AGENTS.md

Guidance for coding agents (and humans) working in this repository.

## What this is

DvLyon's free, MPL-2.0 plugins for RPG Maker MZ. Each plugin is one plain JavaScript file that users download and drop into their game's `js/plugins/` folder. There is no build step, package manager, bundler, linter or automated test suite, so what is committed is what ships.

| Plugin | Path | Requires |
| --- | --- | --- |
| `DvLyon_Core` | `Utils/Core/` | none |
| `DvLyon_MadeBy` | `Scenes/MadeBy/` | Core |
| `DvLyon_UniqueEquips` | `System/UniqueEquips/` | Core |
| `DvLyon_MonsterBoxCore` | `System/MonsterBox/Core/` | Core |
| `DvLyon_Screenshots` | `System/Screenshots/` | none |
| `DvLyon_HUD_Core` | `GameMap/HUD/Core/` | Core |
| `DvLyon_HUD_Leader` | `GameMap/HUD/Leader/` | HUD Core |
| `DvLyon_HUD_Map` | `GameMap/HUD/Map/` | HUD Core |
| `DvLyon_HUD_Gold` | `GameMap/HUD/Gold/` | HUD Core |
| `DvLyon_HUD_Party` | `GameMap/HUD/Party/` | HUD Core |
| `DvLyon_Names` | `GameMap/Names/` | Core |

Each plugin folder holds:

- `DvLyon_<Name>.js`: the plugin.
- `README.md`: description, requirements, parameters, plugin commands, changelog.
- `excerpt.md`: a one-line summary.
- `preview.png`: the preview image.

`versions.json` lists every plugin with its current version. Published plugins fetch this file from `main` at runtime, so its structure, and its location at the repository root, are a public interface.

## Architecture

- **Namespace.** Everything configurable hangs off the global `DvLyon` object, for example `DvLyon.HUDGold.Width`.
- **Saved state.** Core owns `$gameDvLyon`, an instance of `Game_DvLyon`, which is stored in save files as `contents.dvlyon`. Plugins add state by extending `Game_DvLyon.prototype.initialize` and adding accessors.
- **HUD hooks.** HUD Core adds `createDvLyonHUDWindows`, `updateDvLyonHUDWindows` and `terminateDvLyonHUDWindows` to `Scene_Map`. Each HUD module aliases all three. HUD windows inherit from `Window_DvLyonHUD` and draw in `refresh`, which runs every frame.
- **Shared helpers.** Core defines the globals `toNumber`, `toText` and `toBool`, the image loader `ImageManager.loadDvLyon` (reads `img/dvlyon/`), and the gauge, bar and face drawing methods on `Window_Base`.

## Coding style

Match the existing files. Do not run a formatter over them.

### Formatting

- Indent with **tabs**. `DvLyon_UniqueEquips.js` is partly indented with four spaces: follow the surrounding lines there, and do not reindent code you are not otherwise changing.
- **No semicolons**, except on `"use strict";` and the three namespace lines that open each file.
- **Single quotes** for strings, except `"use strict"`. Use template literals only when interpolating.
- Opening braces go on the same line, and `else` goes on the same line as the closing brace.
- No trailing commas.
- Prefer `const`, then `let`. Use `var` only for globals that must be shared between script files (`DvLyon`, `$gameDvLyon`).
- Declare methods with `function` expressions, because they need `this`. Use arrow functions for callbacks.

### File layout

Keep the sections in this order, with the `//====` banner comments (77 `=` characters) between them, and leave out the ones a plugin does not need:

1. `"use strict";` and the title banner.
2. The namespace and version:
   ```js
   var DvLyon = DvLyon || {};
   DvLyon.HUDGold = DvLyon.HUDGold || {};
   DvLyon.HUDGold.version = 2;
   ```
3. The `/*:` annotation block: `@target MZ`, `@base`, `@orderAfter`, `@plugindesc`, `@author`, `@url`, `@help`, then `@command` and `@param` entries.
4. **Helpers** and **Declarations**: global functions and constructors.
5. **Plugin Start**: an IIFE, `(function() { ... })()`, with the subsections Variables, Parameters, Managers, Objects, Scenes, Windows, Extra.
6. **Plugin End**.
7. **Version Checker**.

Name the engine class being changed in a comment above its overrides (`// Scene_Boot` or `/* Scene_Boot */`, whichever the file uses). Introduce a new class with the engine-style `//----` header and a short description.

### Naming

- Plugin files: `DvLyon_<Name>.js`. The name passed to `PluginManager.parameters` and `PluginManager.registerCommand` must be exactly the file name without `.js`.
- Parameters: `PascalCase`, the same in `@param` and on the namespace object.
- Plugin commands: `camelCase`, such as `showHUD`.
- Classes follow the engine: `Game_DvLyonWeapon`, `Window_DvLyonHUDGold`, `Scene_DvLyonMadeBy`.
- Instance fields start with an underscore: `this._showGoldHUD`.
- Anything added to an engine class carries `DvLyon` or the feature name, to avoid clashing with other plugins: `_dvLyonHUDGoldWindow`, `setGoldHUDVisibility`.
- DvLyon identifiers use British spelling (`armour`). Engine names keep theirs (`isArmor`, `$dataArmors`).

### Classes

Use the engine's prototype pattern, not `class`:

```js
function Window_DvLyonHUDGold() {
	this.initialize(...arguments)
}

Window_DvLyonHUDGold.prototype = Object.create(Window_DvLyonHUD.prototype)
Window_DvLyonHUDGold.prototype.constructor = Window_DvLyonHUDGold
```

A class whose instances end up in a save file must be a **global** function, declared outside the IIFE. The engine's `JsonEx` restores objects by looking their constructor up on `window`.

### Extending the engine

Alias and call the original whenever possible. Name the alias `_<Class>_<method>`, and pass on `this`, every argument and the return value:

```js
const _Scene_Map_update = Scene_Map.prototype.update
Scene_Map.prototype.update = function() {
	_Scene_Map_update.call(this)
	this.updateDvLyonHUDWindows()
}
```

Replace an engine method outright only when wrapping cannot work, and keep the engine's contract for every caller when you do.

### Parameters

The engine supplies parameters as strings, and returns an empty object when the plugin is unconfigured or its file was renamed. Always convert them with a fallback that equals the documented `@default`:

```js
DvLyon.HUDGold.Width = toNumber(DvLyon.HUDGold.Parameters['Width'], 240)
```

## Things that break easily

- **Unhandled promise rejections stop the game.** The engine shows a fatal error screen for any of them, so every promise chain needs a `catch`.
- **Existing saves.** Players update plugins, or add them, in the middle of a playthrough. New fields on `Game_DvLyon` need a sensible value when an older save without them is loaded.
- **Database objects.** The engine compares items by identity (`$dataWeapons.includes(item)`). `DvLyon_UniqueEquips` hands out copies, so its code must compare by id.
- **`drawFace` sizes.** In the engine, a face's `width` and `height` crop it. They do not scale it.
- **Optional plugins.** Check that another module exists before using it, as HUD Party does with `DvLyon.HUDLeader`.

## Testing

At minimum, run a syntax check on each changed plugin:

```sh
node --check Utils/Core/DvLyon_Core.js
```

Then try the change in an RPG Maker MZ project: copy the plugins to `js/plugins/`, enable them with Core first, then HUD Core, then the HUD modules, and check the affected feature. Depending on the change, also check a new game, loading a save made before the change, the menu, and a battle. Never commit RPG Maker MZ engine files or default assets, because they are not ours to redistribute.

## Making changes

- Open one pull request against `main` per testable step, and say in it how the step was tested.
- When a plugin's behaviour changes, update all three together:
  1. `DvLyon.<Plugin>.version` in the plugin file.
  2. Its `version` in `versions.json`.
  3. The changelog in its `README.md`.
- Versions are plain numbers compared with `>`, so after `2.9` comes `3`, never `2.10`. The README changelog writes the same version as `2.9.0`.
- When parameters or commands change, update the plugin's `README.md` to match.
- Merge only after the automated Codex review has finished with no findings. Fix any findings and request a new review.

## Review guidelines

- Treat anything that can crash a game, lose or duplicate a player's items, or break loading an existing save as a high-priority finding.
- Flag engine overrides that drop arguments, return values or the original call.
- Flag version numbers that disagree between the plugin file, `versions.json` and the README.
- Do not flag missing semicolons, `var DvLyon`, or prototype-based classes. They are deliberate.
