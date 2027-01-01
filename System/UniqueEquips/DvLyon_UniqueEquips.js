"use strict";

//=============================================================================
// DvLyon
// RPG Maker MZ - DvLyon_UniqueEquips.js
//=============================================================================

var DvLyon = DvLyon || {};
DvLyon.UniqueEquips = DvLyon.UniqueEquips || {};
DvLyon.UniqueEquips.version = 1.2;

/*:
@target MZ
@base DvLyon_Core
@orderAfter DvLyon_Core
@plugindesc Unique Equips
@author DvLyon
@url https://dvlyon.com
@help
== Description ==

Visit https://dvlyon.com/rmmz/plugins/uniqueEquips

== License ==

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

== Support ==

Crediting DvLyon.com in your games is much appreciated!

Follow us on socials:
@dvlyon on Twitter, Instagram, Twitch, TikTok and more!
*/

//=============================================================================
// Declarations
//=============================================================================

function Game_DvLyonUniqueEquip() {
    this.initialize(...arguments)
}

function Game_DvLyonWeapon() {
    this.initialize(...arguments)
}

function Game_DvLyonArmour() {
    this.initialize(...arguments)
}

//=============================================================================
// Plugin Start
//=============================================================================

(function() {

    //=============================================================================
	// Parameters
	//=============================================================================

	DvLyon.UniqueEquips.Parameters = PluginManager.parameters('DvLyon_UniqueEquips')

    //=============================================================================
	// Managers
	//=============================================================================

    // DataManager

    const _DataManager_isWeapon = DataManager.isWeapon
    DataManager.isWeapon = function(item) {
        return _DataManager_isWeapon.call(this, item) || (item && item._weaponId > 0)
    }
    
    const _DataManager_isArmor = DataManager.isArmor
    DataManager.isArmor = function(item) {
        return _DataManager_isArmor.call(this, item) || (item && item._armourId > 0)
    }

    const _DataManager_extractSaveContents = DataManager.extractSaveContents
    DataManager.extractSaveContents = function(contents) {
        _DataManager_extractSaveContents.call(this, contents)
        $gameParty.convertToUniqueEquips()
        $gameActors.convertToUniqueEquips()
    }

	//=============================================================================
	// Objects
	//=============================================================================

    //-----------------------------------------------------------------------------
	// Game_DvLyonUniqueEquip
	//
	// The superclass of Game_DvLyonWeapon and Game_DvLyonArmour.

    Game_DvLyonUniqueEquip.prototype.initialize = function() {
        this._uniqueEquipId = $gameDvLyon.getNextUniqueEquipId()
        this._weaponId = 0
        this._armourId = 0
	}

    Game_DvLyonUniqueEquip.prototype.object = function() {
        return {
            ...this.uniqueObject(),
            _uniqueEquipId: this._uniqueEquipId,
            _weaponId: this._weaponId,
            _armourId: this._armourId
        }
	}

    Game_DvLyonUniqueEquip.prototype.uniqueObject = function() {
        return { ...this.baseObject() }
	}

    // True for the unique item itself, or for the database item it's based on
    Game_DvLyonUniqueEquip.prototype.matches = function(item) {
        if (!item) {
            return false
        } else if (item._uniqueEquipId !== undefined) {
            return this._uniqueEquipId === item._uniqueEquipId
        } else if (DataManager.isWeapon(item)) {
            return this._weaponId === item.id
        } else {
            return DataManager.isArmor(item) && this._armourId === item.id
        }
    }

    //-----------------------------------------------------------------------------
	// Game_DvLyonWeapon
	//
	// The game object class for an unique weapon.

    Game_DvLyonWeapon.prototype = Object.create(Game_DvLyonUniqueEquip.prototype)
    Game_DvLyonWeapon.prototype.constructor = Game_DvLyonWeapon

    Game_DvLyonWeapon.prototype.initialize = function(itemId) {
        Game_DvLyonUniqueEquip.prototype.initialize.call(this)
        this._weaponId = itemId
	}

    Game_DvLyonWeapon.prototype.baseObject = function() {
        return $dataWeapons[this._weaponId]
	}

    //-----------------------------------------------------------------------------
	// Game_DvLyonArmour
	//
	// The game object class for an unique armour.

    Game_DvLyonArmour.prototype = Object.create(Game_DvLyonUniqueEquip.prototype)
    Game_DvLyonArmour.prototype.constructor = Game_DvLyonArmour

    Game_DvLyonArmour.prototype.initialize = function(itemId) {
        Game_DvLyonUniqueEquip.prototype.initialize.call(this)
        this._armourId = itemId
	}

    Game_DvLyonArmour.prototype.baseObject = function() {
        return $dataArmors[this._armourId]
	}

    // Game_DvLyon

    const _Game_DvLyon_initialize = Game_DvLyon.prototype.initialize
    Game_DvLyon.prototype.initialize = function() {
		_Game_DvLyon_initialize.call(this)
        this._nextUniqueEquipId = 0
        this._uniqueEquips = []
	}

    Game_DvLyon.prototype.getNextUniqueEquipId = function() {
        return this._nextUniqueEquipId++
    }

    Game_DvLyon.prototype.uniqueEquips = function() {
		return this._uniqueEquips.map(uE => uE.object())
	}

    Game_DvLyon.prototype.weapons = function() {
		return this._uniqueEquips.filter(uE => uE._weaponId > 0).map(uE => uE.object())
	}

    Game_DvLyon.prototype.armours = function() {
		return this._uniqueEquips.filter(uE => uE._armourId > 0).map(uE => uE.object())
	}

    Game_DvLyon.prototype.findUniqueEquip = function(item) {
        return this._uniqueEquips.find(uE => uE.matches(item))
    }

    Game_DvLyon.prototype.countUniqueEquips = function(item) {
        return this._uniqueEquips.filter(uE => uE.matches(item)).length
    }

    Game_DvLyon.prototype.createUniqueEquip = function(isWeapon, itemId) {
        return isWeapon ? new Game_DvLyonWeapon(itemId) : new Game_DvLyonArmour(itemId)
    }

    Game_DvLyon.prototype.addUniqueEquip = function(uniqueEquip) {
        this._uniqueEquips.push(uniqueEquip)
    }

    Game_DvLyon.prototype.getUniqueEquip = function(uniqueEquipId) {
        return this._uniqueEquips.find(ue => ue._uniqueEquipId === uniqueEquipId)
    }

    Game_DvLyon.prototype.gainUniqueEquip = function(isWeapon, itemId) {
        this.addUniqueEquip(this.createUniqueEquip(isWeapon, itemId))
	}

    Game_DvLyon.prototype.loseUniqueEquip = function(uniqueEquipId) {
        const index = this._uniqueEquips.findIndex(ue => ue._uniqueEquipId === uniqueEquipId)
        if (index >= 0) {
            this._uniqueEquips.splice(index, 1)
        }
    }

    // Game_Actors

    Game_Actors.prototype.convertToUniqueEquips = function() {
        this._data.filter(actor => actor).forEach(actor => actor.convertToUniqueEquips())
    }

    // Game_Actor

    Game_Actor.prototype.initEquips = function(equips) {
        const slots = this.equipSlots()
        const maxSlots = slots.length
        this._equips = []
        for (let i = 0; i < maxSlots; i++) {
            if (equips[i]) {
                this._equips.push($gameDvLyon.createUniqueEquip(slots[i] === 1, equips[i]))
            } else {
                this._equips.push(null)
            }
        }
        this.releaseUnequippableItems(true)
        this.refresh()
    }

    Game_Actor.prototype.equips = function() {
        return this._equips.map(item => item ? item.object() : null)
    }

    // Equips saved before this plugin was added are Game_Item objects
    Game_Actor.prototype.convertToUniqueEquips = function() {
        this._equips = this._equips.map(equip => {
            if (equip instanceof Game_Item) {
                return equip.object() ? $gameDvLyon.createUniqueEquip(equip.isWeapon(), equip.itemId()) : null
            } else {
                return equip || null
            }
        })
    }

    Game_Actor.prototype.changeEquip = function(slotId, item) {
        const newEquip = item ? $gameDvLyon.findUniqueEquip(item) : null
        if (item && (!newEquip || this.equipSlots()[slotId] !== item.etypeId)) {
            return
        }
        if (newEquip) {
            $gameDvLyon.loseUniqueEquip(newEquip._uniqueEquipId)
        }
        this.returnEquipToParty(slotId)
        this._equips[slotId] = newEquip
        this.refresh()
    }

    Game_Actor.prototype.forceChangeEquip = function(slotId, item) {
        if (item) {
            const uniqueEquip = $gameDvLyon.getUniqueEquip(item._uniqueEquipId)
            this._equips[slotId] = uniqueEquip || $gameDvLyon.createUniqueEquip(DataManager.isWeapon(item), item.id)
        } else {
            this._equips[slotId] = null
        }
        this.releaseUnequippableItems(true)
        this.refresh()
    }

    Game_Actor.prototype.returnEquipToParty = function(slotId) {
        if (this._equips[slotId]) {
            $gameDvLyon.addUniqueEquip(this._equips[slotId])
        }
        this._equips[slotId] = null
        $gameMap.requestRefresh()
    }

    Game_Actor.prototype.hasWeapon = function(weapon) {
        return this.isEquipped(weapon)
    }

    Game_Actor.prototype.hasArmor = function(armor) {
        return this.isEquipped(armor)
    }

    Game_Actor.prototype.isEquipped = function(item) {
        return this._equips.some(equip => equip && equip.matches(item))
    }

    Game_Actor.prototype.discardEquip = function(item) {
        const slotId = this._equips.findIndex(equip => equip && equip.matches(item))
        if (slotId >= 0) {
            this._equips[slotId] = null
        }
    }

    Game_Actor.prototype.releaseUnequippableItems = function(forcing) {
        for (;;) {
            const slots = this.equipSlots()
            const equips = this.equips()
            let changed = false
            for (let i = 0; i < equips.length; i++) {
                const item = equips[i]
                if (item && (!this.canEquip(item) || item.etypeId !== slots[i])) {
                    if (!forcing) {
                        this.returnEquipToParty(i)
                    }
                    this._equips[i] = null
                    changed = true
                }
            }
            if (!changed) {
                break
            }
        }
    }

    // Game_Party

    // Items saved before this plugin was added are kept as amounts
    Game_Party.prototype.convertToUniqueEquips = function() {
        for (const [id, amount] of Object.entries(this._weapons)) {
            for (let i = 0; i < amount; i++) {
                $gameDvLyon.gainUniqueEquip(true, Number(id))
            }
        }
        for (const [id, amount] of Object.entries(this._armors)) {
            for (let i = 0; i < amount; i++) {
                $gameDvLyon.gainUniqueEquip(false, Number(id))
            }
        }
        this._weapons = {}
        this._armors = {}
    }

    Game_Party.prototype.weapons = function() {
        return $gameDvLyon.weapons()
    }
    
    Game_Party.prototype.armors = function() {
        return $gameDvLyon.armours()
    }

    Game_Party.prototype.equipItems = function() {
        return $gameDvLyon.uniqueEquips()
    }

    const _Game_Party_numItems = Game_Party.prototype.numItems
    Game_Party.prototype.numItems = function(item) {
        if (DataManager.isWeapon(item) || DataManager.isArmor(item)) {
            return $gameDvLyon.countUniqueEquips(item)
        } else {
            return _Game_Party_numItems.call(this, item)
        }
    }

    Game_Party.prototype.isAnyMemberEquipped = function(item) {
        if (DataManager.isWeapon(item) || DataManager.isArmor(item)) {
            return this.members().some(actor => actor.isEquipped(item))
        } else {
            return false
        }
    }

    const _Game_Party_gainItem = Game_Party.prototype.gainItem
    Game_Party.prototype.gainItem = function(item, amount, includeEquip) {
        if (DataManager.isWeapon(item) || DataManager.isArmor(item)) {
            const space = this.maxItems(item) - this.numItems(item)
            for (let i = 0; i < Math.min(amount, space); i++) {
                $gameDvLyon.gainUniqueEquip(DataManager.isWeapon(item), item.id)
            }
            let remaining = -amount
            while (remaining > 0 && this.numItems(item) > 0) {
                $gameDvLyon.loseUniqueEquip($gameDvLyon.findUniqueEquip(item)._uniqueEquipId)
                remaining--
            }
            if (includeEquip && remaining > 0) {
                this.discardMembersEquip(item, remaining)
            }
            $gameMap.requestRefresh()
        } else {
            _Game_Party_gainItem.call(this, item, amount, includeEquip)
        }
    }

    //=============================================================================
	// Windows
	//=============================================================================

    // Window_ItemList

    const _Window_ItemList_needsNumber = Window_ItemList.prototype.needsNumber
    Window_ItemList.prototype.needsNumber = function() {
        if (this._category === "weapon" || this._category === "armor") {
            return false
        } else {
            return _Window_ItemList_needsNumber.call(this)
        }
    }

    // Window_EquipItem

    Window_EquipItem.prototype.needsNumber = function() {
        return false
    }

})()

//=============================================================================
// Plugin End
//=============================================================================

//=============================================================================
// Version Checker
//=============================================================================

function versionChecker() {
	const url = 'https://raw.githubusercontent.com/dvlyon/RMMZ/main/versions.json'
	fetch(url)
	.then(res => {
		return res.json()
	})
	.then(function(body) {
		if (body && body.uniqueEquips && (body.uniqueEquips.version > DvLyon.UniqueEquips.version)) {
			const text = 'An updated version of DvLyon_UniqueEquips is available at https://dvlyon.com/rmmz/plugins/uniqueEquips'
			console.info(text)
		}
	})
	.catch(() => {}) // An unhandled rejection would stop the game
}

versionChecker()
