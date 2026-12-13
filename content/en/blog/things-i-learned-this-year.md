---
title: Things I learned this year
description: What I keep coming back to, from the weight of small decisions to the people who never behave like our mockups.
author: Rémy Canal
date: 2026-06-21
image: /blog/things-i-learned-this-year/cover.jpg
width: 6048
height: 4032
tags:
  - Notes
  - Process
  - Craft
---

I didn't have a big revelation this year. I wish I had, it would make a much better opening. What I have is a few ideas that kept coming back, usually on an ordinary afternoon when something small was giving me more trouble than it should.

## The cost of a small decision

You pick a font. You add a library to save yourself an hour. You split a component one way and not another. None of it feels like much at the time, and months later you find that half the project is leaning on it.

So which decisions deserve a long think? Surely not all of them, or nothing would ever get made. What helps me is asking how hard it would be to change my mind. A colour takes a minute to undo. The way the components fit together can take weeks. I'd rather settle the first kind quickly, even badly, and slow down for the second.

The catch is that you can't always tell them apart in the moment. That's why I write down a few lines about why I did something, and what would make me do it differently. It turns a rule into a bet. And when one part looks really risky, I try that part first, before everything else gets built on top of it.

## Designing for the things that go wrong

We spend an enormous amount of time on the version where everything works. The image loads, the connection holds, the form is filled in correctly on the first try.

But think about when you really read what's on a screen. Often it's when something has failed. You've typed a long message, you press send and nothing happens. Did it go? Is your text still there? If you try again, will it be sent twice? Right then, you couldn't care less how nice the home page was.

An empty page, a broken image, a lost connection are part of the experience too, even if they never make it into the mockup. Say what happened, keep what the person typed, show them what they can do now. It's mostly good manners.

## The difference between working and feeling right

Something can pass every check and still be wrong. The animation runs smoothly and drags. The site loads quickly and somehow feels heavy. You can't really file a bug for that, so it's easy to talk yourself out of it.

I've come to trust that small irritation, even before I can explain it. The trouble is that after a day on the same page, I stop feeling anything at all. So when I can, I leave a night. The page I open the next morning belongs to a stranger, and strangers notice things.

## Every shortcut has a destination

I have nothing against shortcuts. A quick fix on the right day is a perfectly good decision, as long as you know what you're giving up for it.

Often it's time, borrowed from later. The library you added will want updating. The temporary solution will still be there next spring, and by then nobody will dare touch it. Even the clever, tidy option can be a shortcut: you build an abstraction for all the cases you're sure are coming, and it ends up serving exactly one.

So I try to ask where this one leads. If I can answer, and I can live with the answer, I take it.

## The problem with the perfect user

The person in our mockups is wonderful. They read everything, they understand every icon, they have a recent phone and a good connection, and they go politely from step one to step two.

I've never met them. Real people are on a train, holding the phone in one hand, reading one word in three. They've made the text bigger. They navigate with a keyboard. They leave in the middle of a payment to check something. Their name doesn't fit in the field.

They aren't doing it wrong. They just have other things going on. Designing for them means putting real content in early (French headlines are very good at breaking things) and being a little less proud of a layout that only works in ideal conditions.

## Progress is often quiet

None of this would make much of a case study. A better name, one dependency less, a loading state that tells the truth. But I'm the one who'll open the project again in three months, and I'll feel the difference.
