// Presentation aliases only. Stable identities remain in configs, receipts and replays.
export const aliases = Object.freeze({
    Foil: 'Sword', Pack: 'Duplicator', Halo: 'Orbital', Knuckle: 'Unarmed',
    Thud: 'Slammy', Rivet: 'Turret', Scope: 'Sniper', Dealer: 'Draftmaster',
    Flare: 'Blue Sun', Crypt: 'Necromancer', Toad: 'Poison', Thorn: 'Spikey',
    Pip: 'Apple', Buzz: 'Hive Ball', Nimbus: 'Zeus', Brine: 'Trident',
    Anchor: 'Grappler', Toot: 'Train', Lucky: 'Jackpot', Wisp: 'Fairy',
    Lance: 'Piercer', Slice: 'Scissor', Pixel: 'RGB', Poles: 'Magnet',
    Mason: 'Architect', Cinder: 'Meteor', Nova: 'Purple Sun', Zenith: 'The Sun',
    Drift: 'Snowball', Doodle: 'Artist', Butter: 'Pancake', Grove: 'Tree',
    Bobber: 'John Rod', Tilt: 'Pinball', Fold: 'Origami', Dune: 'Sand Pharaoh',
})
export const displayName = internal => Object.hasOwn(aliases, internal) ? aliases[internal] : internal
