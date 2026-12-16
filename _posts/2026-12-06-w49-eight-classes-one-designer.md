---
title: "Week ten: eight classes from one designer"
description: "All eight of KibblesTasty's free classes are in Cerberus's Kibbles pack for the next update. Then we went back over every feature that only spent a use and made it actually play, and testing learned to pick a scope."
week: 2026-W49
app: Cerberus
image: /assets/devlog/2026-w49/og.png
image_alt: "The Bark Blog, week 49: Week ten, eight classes from one designer, beside a Paragon's sheet with Enhanced Movement counting down from one minute"
og_shot: /assets/devlog/2026-w49/paragon-in-play.png
---

Last week ended with a tease: our first content from outside the SRD, built one mechanic at a time
and switched off by default. Here it is. KibblesTasty's free classes are in Cerberus now, all
eight of them, in a bundled Kibbles pack. It's coming in the next update, it starts off on the
Packs screen, and he's credited on About.

The Warlord, Spellblade, Warden and Occultist were already in. This week the Paragon, Psion,
Summoner and Inventor joined them. Opus built all four.

## Eight classes, one designer

These aren't small classes. The Summoner alone brings 12 planes of study with 48 summons, 8
Callings and about 100 Esoteric Secrets. That's more stuff than some whole games. On top of that,
eight Active Feats from the back of the Paragon book are offered on every Kibbles class's feat
pick.

The Psion runs on Psi Points, so its sheet gets a pool and buttons to spend it. Telekinetic
Movement lets you pick how many points go in.

{% include shot.html src="/assets/devlog/2026-w49/psion-resources.png" alt="A Psion's sheet, Iri, Psion 5 Unleashed Mind, Human Sage, on the Resources tab: Psi Points 5 of 5 with a Telekinetic Movement button, and a Telekinetic Movement card with buttons to spend 1, 2 or 3 points" caption="Iri has 5 Psi Points and a lot of feelings about where your furniture goes." %}

## A feature plays, or it's the table's call

As the classes landed, the count of features that didn't play yet stayed pretty high. So I kept
asking the same thing: is this stuff that needs engine work, or is it truly something only the
table can decide? Some things honestly do need a game board. But a lot of it didn't, and I didn't
want us bending the rules or leaving things out just because the engine wasn't there yet.

So the rule got simple. A feature plays, or it's listed as the table's call with a one-line reason.
"Needs engine work" isn't a reason. It's the same rule as week seven's no-text-only features,
just stretched over a whole pack now.

A test pass then listed 28 features that spent a use and did nothing else. You'd tap it, a pip
would go, and that was it. The last of them landed Sunday: the Summoner's secrets, the Warden's
features and the Inventor's upgrades all play now. Opus did those too.

{% include shot.html src="/assets/devlog/2026-w49/paragon-in-play.png" alt="A Paragon's sheet, Pax, Paragon 5 Symbiotic, Dwarf Soldier, with an Enhanced Movement chip counting down from 1:00, a notice 'Enhanced Movement: save DC 14.', Exertion 4 of 4 and an Enhanced Movement card marked 'In effect' with an End button" caption="Enhanced Movement actually does something now. It has a timer and everything." %}

One more call came out of this. Should pack feats only show up for the pack's own classes? Nope.
The whole point of a pack is that it adds to the base game, so the SRD's classes get the perks
too. Pack feats are offered to every class now.

## Test by scope

With a pack in the app, I wanted the testing to know what it was testing. So each round now picks
a scope: the SRD alone, a pack alone, or both together. When the runs come back, we compare them
for overlap before planning any fixes, so the same bug doesn't get fixed twice by two different
threads.

Passes 20, 21 and 22 ran this week, each one fixed before the next. Fable ran the 5E passes until
we burned through the week's Fable, and then Opus and Sonnet picked up the last runs. Fable fixed
pass 21's batch, and Opus took the fixes for 20 and 22. Here's what came out of them:

- **Grapple and Shove** play at a table and solo, and the Grappler feat's Advantage works.
- **A monster can Counterspell** a hero's spell at a table.
- **The Epic Boons** play.
- **Thrown gear** like Acid, Alchemist's Fire, Holy Water, a Net and Oil trades an attack for a
  throw.
- **Combat ends** when the fight's won.
- **A reload** keeps any open offers.
- **Relentless Endurance** and a handful of other class fixes.

{% include shot.html src="/assets/devlog/2026-w49/relentless-endurance.png" alt="An Orc Ranger's Hit Points panel at 0 of 44, 'Dying: roll death saves', with empty success and failure circles, a gold 'Relentless Endurance: drop to 1 HP instead, 1 left' button above a red Roll death save button and 'An ally stabilized you'" caption="Ushka would rather not roll death saves today, thanks." %}

## Also in the pile

- **Brew waits too.** The Brew builder waits for Next, like the hero builder already does.
- **Shares stay shared.** A CC-BY share stays shared.
- **Targeting.** One-creature spells take one creature, aims start fresh, and Bless reaches
  companions.
- **Tags.** Pack features lost a Table tag they shouldn't have had.

## What didn't go great

We ran out of model time. Mid-week we hit the limit on Fable for the week, so the last 5E passes
moved to Opus and Sonnet. Not a disaster, but it's a weird thing to plan a week around.

Eight classes from one designer, 28 features that finally do something and three test passes.
That's week ten. See you next week.
