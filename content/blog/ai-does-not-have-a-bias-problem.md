---
title: AI Doesn't Have a Bias Problem. Humanity Does.
description: AI bias is a mirror, not a glitch. Three stories, from hiring to hospitals to courts, and what they say about the societies that produced the data.
author: Rémy Canal
date: 2026-09-17
image: /blog/ai-does-not-have-a-bias-problem/cover.jpg
width: 7200
height: 4050
tags:
  - AI
  - Ethics
  - Society
---

Every few months a new study shows an AI system treating people unfairly, and we describe it as a bias problem, as if the flaw lived inside the machine. But a machine has no prejudice of its own. What it has is ours, applied with perfect consistency.

## A résumé that learned who gets hired

In 2018, Reuters revealed that Amazon had shut down an experimental recruiting tool. Engineers had trained it on ten years of résumés sent to the company. Most came from men, which says something about the tech industry, and the tool drew the obvious conclusion: a good candidate looks like the people who were hired before. It started marking down résumés that contained the word “women's,” as in “women's chess club captain.” It marked down graduates of two all-women's colleges.

Nobody had written a sexist rule, and nobody needed to. The rule was already there, laid down by years of real hiring decisions.

Engineers have a phrase for bad results: garbage in, garbage out. It's reassuring, because it puts the blame on the input. But here the input wasn't garbage. It was an accurate record of how an industry behaved. The model didn't misread our world. It read it perfectly.

## A bill is not an illness

In 2019, researchers writing in _Science_ looked at an algorithm used on millions of patients in the US to decide who should get extra care. It ranked people by how much their care was expected to cost, on the logic that sicker people cost more.

But less money is spent on Black patients than on white patients who are just as ill, for reasons that include access, insurance, distance and distrust. The algorithm saw smaller bills and concluded smaller needs. At the same risk score, Black patients were considerably sicker.

Race was never an input. Inequality had simply passed through the invoice. This is the kind of bias that's hardest to catch, because it hides in numbers that look neutral: income, postcode, spending, arrests. Each of them carries history. Give them to a machine and the history comes out looking like mathematics.

## Justice in a spreadsheet

In 2016, ProPublica investigated COMPAS, a score used in American courts to estimate whether a defendant would reoffend. Black defendants who did not go on to reoffend were wrongly flagged as high risk almost twice as often as white defendants. The company answered that its scores were equally accurate for both groups: a given score meant the same likelihood of reoffending, whoever you were.

Both were right. Mathematicians later showed that when two groups don't have the same recorded rate of reoffending, you can't satisfy every definition of fairness at once, unless the prediction is perfect.

That's where the story leaves the lab. Those recorded rates come from arrest records, and arrest records reflect, in part, where police chose to look. That depends on decisions about neighborhoods, budgets and priorities that are political whether or not anyone calls them that. The tool learned from the results of decades of choices about who gets watched, then helped decide who gets released.

And the question it forces on us isn't technical. Which mistake is worse: keeping someone in jail who would not have reoffended, or releasing someone who will? A society has to answer that, and different answers are defensible. For centuries we got by leaving it vague, in the discretion of judges and the gaps of the law. A program can't be vague. Somebody has to write the answer down as a number, and then everyone can read it.

## What was is not what should be

The philosopher David Hume noticed that you can't get an “ought” out of an “is.” A pile of facts about the world doesn't tell you how the world should be.

A dataset is a record of what happened. Training a model on it and calling the result objective quietly assumes that what happened was acceptable. When it wasn't, the model has no way of knowing. Only we do, and only if we say so.

> A model doesn't invent our values. It inherits them, then applies them a million times a day.

## A mirror that talks back

The mirror only goes so far, because these systems don't stand still. Police go where crime was recorded and record more crime there. A feed shows us what we clicked, so we click more of it. The reflection turns into a loop, and the loop starts shaping the thing it was supposed to show.

It's tempting to treat all this as a defect to patch in the next release. Calling it “AI bias” keeps the problem at arm's length and lets it belong to someone else: the engineers, the vendor, the algorithm. The three stories above have nothing in common technically. What they share is us, our payrolls, our hospitals and our courts, each with its own history that nobody ever closed.

## What changes

I build interfaces, the screens where a model's output turns into a decision: a score, a ranking, a “recommended for you.” It's a small place to stand, but it's where you decide whether a judgment stays hidden or lands in front of a person who can question it. Anyone standing there should be asking what the system is really measuring, who is missing from the data and from the room, and who pays when it's wrong.

The bigger choices aren't for engineers alone. What counts as fair is a question for citizens, courts, legislators and the people on the receiving end, and it always was.

A model can be retrained in a week. The hospitals, courts and payrolls that taught it will take longer. But for once the problem is written down, in numbers, where anyone can read it. That's uncomfortable, and I think it's the most useful thing these systems have given us so far.
