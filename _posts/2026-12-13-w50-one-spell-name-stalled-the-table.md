---
title: "Week eleven: one spell name stalled the whole table"
description: "Test pass 23 ran the SRD, the Kibbles pack and both together at once, and found a bug where one spell's name could quietly freeze a player's phone for the rest of the night. Plus the app starts on older iPhones again, and Headbutt is a real move now."
week: 2026-W50
app: Cerberus
image: /assets/devlog/2026-w50/og.png
image_alt: "The Bark Blog, week 50: Week eleven, one spell name stalled the whole table, beside a Cleric's phone in round 2 showing a Sacred Flame damage card"
og_shot: /assets/devlog/2026-w50/sacred-flame-at-table.png
---

A quieter week by count, and a heavier one by what the testing turned up. Test pass 23 ran all
three scopes at the same time: the SRD alone, the Kibbles pack alone, and both together. Fable ran
every round. The SRD side came back with something we hadn't seen in a while: a blocker.

## One bad message, and the whole night's gone

Here's how a save spell works at a table. A player casts something like Sacred Flame, the DM's
device rolls the monster's save, and the result goes back to the caster's phone. That message is
supposed to carry the spell's ID. For spells with a space or an apostrophe in the name, it was
sending the display name instead.

The phone looked at that, said nope, and rejected it. That alone would've been a small bug. The
problem is that a phone takes the table's messages strictly in order. So it sat there waiting on
the message it threw out, and every hit, heal and spell after it got dropped. For the rest of the
session.

{% include shot.html src="/assets/devlog/2026-w50/sacred-flame-at-table.png" alt="A Dwarf Cleric's phone at a table in round 2, the wheel's Action marked Used, a Sacred Flame damage card showing a d8 rolled 5, '5 radiant, Dexterity save DC 13', under a notice: 'Goblin Warrior 2 rolls its save on the DM's screen.'" caption="From the test run that found it, before the fix. The Goblin's save is the answer this phone never got." %}

Honestly, the in-order queue is the right design. At a table, every hit has to land exactly once,
so you never skip a message and you never repeat one. That's also exactly why one bad message took
the whole night down with it.

So the queue stays, and it just can't get stuck anymore. Opus fixed the ID so the right thing gets
sent. A message that doesn't parse is now taken and acknowledged anyway, so it can't block anything
behind it. And neither side sends a message the other side's parser would reject in the first
place.

The same batch cleared the pass's majors too:

- **Grappled** gives Disadvantage on attacks at anyone but the grappler.
- **Stable** clears your death save failures.
- **Turn Undead** only lists Undead.
- **Chromatic Orb's** leap rolls at a table.
- **Shove and Grapple** stop aiming at the last creature on their own.
- **Enlarge/Reduce** asks which one and who it's on, then actually changes size, Strength rolls and
  weapon damage.

## The app wouldn't start on older iPhones

The crash reports showed the app failing to load at all on iOS 15 through 16.3. Not crashing
partway through. Just not starting.

The culprit was a kind of text-matching pattern called a lookbehind. Older versions of the
iPhone's web engine can't read them, and one sat in code that every launch loads. One pattern,
whole app down. Pretty on theme for the week.

Opus rewrote the first batch as matches that do the same thing, and the rest followed in a second
pass, so there are none left in shipped code. The first eight were checked old against new on the
app's own content text and on about 200,000 random strings, with zero differences. Then a lint
rule went in that fails CI if anyone adds a new one. I don't trust "we'll remember" for this kind
of thing.

While we were in there, source maps now go to the crash reporter at build time, so the next crash
report points at a real line of code instead of minified soup. None of the maps ship in the app.

## Headbutt is a real move now

Headbutt was a name, an icon and a Table tag. You could tap it and a pip went away. The hybrid
round flagged it, and my call was the same one as the last few weeks: build it, don't tag it.

{% include shot.html src="/assets/devlog/2026-w50/headbutt-before.png" alt="A Dwarf Barbarian 4, Path of the Berserker, in round 1 with the Attack ring open (Greataxe, Spear, Shortbow, Handaxe, Grapple, Improvised weapon, Shove, Unarmed Strike) above a Headbutt card tagged Table, '1 / 1, 3 Bludgeoning', with Use & Roll" caption="Before: Headbutt with a Table tag and not much else. That tag is gone now, and it hits." %}

Now it's an Unarmed Strike that adds your Constitution modifier, takes the same amount off you, and
Dazes you both. Dazed got added as a pack condition for it. The other martial feats
came along too: Karmic Cycle, Wind Cleave's Parry Projectile and the rest.

The rest of the pack kept filling in:

- **Shaman spirits** take a spell slot (Opus built that), and the manifested spirit plays.
- **The Warden, Psion, Summoner, Paragon and Inventor** all got fixes from the pack round.
- **Reaction offers** don't just flash by in a toast anymore.
- **Pack words tap for their meaning.** A pack can list its own rules words, like Exertion, Psi
  Points and Essence, and they get the same tap-to-explain underline as SRD words. Opus did
  that one too.

The Kibbles pack is still coming in the next update, switched off by default.

## Smaller tracks

Several test runs ended before they finished their plan. The agents ran out of room partway
through long ones. So I asked the obvious question: do the plans just need to be broken up more?
They did. Fable split them into smaller tracks with a coverage checklist, so a run that stops early
at least leaves a clear list of what it didn't get to.

## What didn't go great

A blocker after 22 test passes. Not a great feeling. In fairness, it was a sneaky one: it only
shows at a table, only after a specific kind of spell, and every message after it hides it.
Earlier passes cast save spells at tables, just never one with a space in its name followed by
enough play to notice what went missing.

And the older-iPhone crash is one no test could've caught, because none of them run an iOS 15 web
engine. The crash reports found it. The lint rule is what keeps it found.

One spell name, one text pattern and one Headbutt that finally hits. That's week eleven. See you
next week.
