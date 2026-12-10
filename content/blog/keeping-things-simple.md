---
title: Keeping things simple
description: Building the complicated thing is a skill. Making a simple one that fits its purpose exactly is a harder one. Notes on why simplicity is something you arrive at, and on where the complexity goes.
author: Rémy Canal
date: 2026-04-03
image: /blog/keeping-things-simple/cover.jpg
width: 6016
height: 3900
tags:
  - Design
  - UX
  - Notes
---

If you've scrolled through the home page of this site, you've already met a sentence I'm fond of: "Simplicity is the ultimate sophistication". I put it there because I try to apply it to every project, and because it's easy to hear it as a remark about taste. I hear it as a remark about difficulty.

Most people take it as advice to do less. I take it as a claim that the simple thing, when it's done properly, is harder to make than the complicated one, and that this is the reason it deserves admiring. This whole post is me trying to say why I believe that.

## The effort that shows

Complexity is visible. When a screen has twelve controls, three animations and a clever hover state, you can see that somebody worked, and the work is its own kind of proof. It says: look what was possible. There's nothing wrong with wanting to say that. I've built plenty of things whose main purpose, if I'm honest, was to show that I could, and being able to build them matters. It's where the craft starts.

But a complicated thing can hide its mistakes. If one idea in twelve is wrong, the other eleven distract you from it. A simple thing has nowhere to hide. With three elements on the page, each one carries a third of the whole, and if one is slightly off, everybody sees it. That's why a good simple design makes me a little nervous, the way a plain sentence does. There's no ornament to blame.

A well-cut jacket is the example I keep coming back to. When it fits, it looks like nothing at all. You see the person, not the jacket. It took years of skill to make, and the better it is, the less trace of that skill remains. We're bad at rewarding work like that, because there's nothing to point at.

## The same letter, shorter

Pascal once apologised at the end of a letter for its length, explaining that he hadn't had the time to make it shorter. It's the sentence I think of whenever somebody says a design looks easy.

Shorter takes longer because shortening needs understanding. You can't separate what matters from what doesn't until you know what the thing is for, and you only know that at the end of a lot of work, never at the beginning. So there are two kinds of simple, and from the outside they're identical. One comes before you've understood the problem. It's the first draft, built by someone who hasn't yet seen what's hard. The other comes after. It's what remains once you've understood everything the complicated version was trying to do, and found the smaller shape that does it. The first is simplistic. The second is the one the sentence on my home page is about.

> The simple version is what's left after you've understood everything the complicated one was trying to do.

## Where the complexity goes

Larry Tesler, who spent years at Xerox PARC and Apple, argued that every system carries an amount of complexity that can't be removed. You can only choose who deals with it: the visitor, the person maintaining the thing, or the code. It's the most honest account of "simple" I know. A simple interface is one where somebody else has already done the hard part, and that somebody is usually me.

Writing a page on my site is just Markdown and a few well-named fields. The complexity didn't vanish. It sits in the components and in the content schema, where I deal with it once, so I don't have to again every time I publish and the reader never learns it exists. That's the exchange I'm after. Rich Hickey draws a distinction that helps here: simple means few things tangled together, easy means close at hand. Plenty of things are easy and nowhere near simple, like a single button with five systems knotted together underneath. I'd rather build the other way round, something that takes real work to make and almost none to use.

## Not the same as less

None of this is an argument for emptiness. Taking things away is easy too, and just as capable of being wrong. An interface stripped bare can be as thoughtless as one stuffed full. What I'm after isn't the smallest number of things. It's the right ones, in the right amount, for this person and this moment, which is sometimes quite a lot.

That's where it gets difficult, because the superfluous and the essential often look alike. An underline on a link can pass for clutter until you meet someone who can't tell colours apart. The ring that shows where the keyboard focus is looks heavy to anyone who uses a mouse, and it's the only map somebody else has. A label above a field, some white space between two groups: each does a quiet job, and each is first in line when someone wants things to look cleaner. No rule can tell decoration from structure. It takes knowing what the page is for, and who is on the other end of it.

## A sentence on the home page

That's why the line sits where it does. It's there as a reminder to me, more than to anyone, and visitors happen to be able to read it. Being able to build the complicated thing is where the craft begins, and I'm glad I can. The harder part comes afterwards: knowing when the complicated thing isn't wanted, and then making the simple one so well fitted to its purpose that nobody suspects it was ever hard.
