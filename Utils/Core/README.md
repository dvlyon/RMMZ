# DvLyon Core

## DvLyon - RMMZ

### Description

DvLyon_Core is the core of all plugin functionality for the [DvLyon](https://dvlyon.com) collection of RPG Maker MZ plugins. It is required by all the plugins, and comes with some nifty extra functions specially tailored for game development.

### License

This plugin is distributed under the following license:

	This Source Code Form is subject to the terms of the Mozilla Public
	License, v. 2.0. If a copy of the MPL was not distributed with this
	file, You can obtain one at http://mozilla.org/MPL/2.0/.

[Mozilla Public License Version 2.0](http://mozilla.org/MPL/2.0/ "Mozilla Public License Version 2.0")

### Usage

Simply install, activate and configure parameters.

#### Parameters

##### Skip Title If No Save
###### boolean

If active, the game would start directly when there's no save game data. (Skips title screen). Meant mostly for game development.

##### Auto Open Dev Tools
###### boolean

If active, opens the development tools on game load and refresh. Meant for game development.

### Changelog

* 2.4.0 - Jan 1, 2027
  * Fixed squashed faces in the menu and battle screens. Update DvLyon_HUD_Core to 2.3.0 or later along with this version.
* 2.3.0 - Jan 1, 2027
  * Fixed saves made before this plugin, or a plugin that depends on it, was added to the game.
* 2.2.0 - Jan 1, 2027
  * Fixed the game stopping with an error when the version check can't reach the internet.
* 2.0.0 - Jun 22
  * Project cleanup.
* 1.2.0 - Sep 16, 2020
  * Added drawActorFace and drawGauge methods to all windows.
* 1.1.0 - Sep 13, 2020
  * Added drawManaBar method to all windows.
* 1.0.0 - Aug 26, 2020
  * Release.

### Contributing

If you could credit [DvLyon](https://dvlyon.com) in your games, I'd really appreciate it!

### Contacting

Multiple ways of contacting me are available at [DvLyon](https://dvlyon.com).
