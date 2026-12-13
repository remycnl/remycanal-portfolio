---
title: Concevoir une interface qui sait quand se taire
description: Chaque message envoyé par une interface prélève une part de l'attention de quelqu'un. Une réflexion sur la retenue, et sur la différence entre le silence qui respecte une personne et celui qui l'abandonne.
author: Rémy Canal
date: 2026-05-08
image: /blog/designing-an-interface-that-knows-when-to-say-nothing/cover.jpg
width: 8000
height: 4500
tags:
  - Design
  - UX
  - Typographie
---

Nous avons presque tous déjà connu un détecteur de fumée qui se déclenchait chaque fois que quelqu'un faisait griller du pain. Cela ne dure jamais bien longtemps. Quelqu'un monte sur une chaise, retire la pile, et le détecteur reste au plafond, parfaitement fonctionnel, sans plus jamais rien dire. Jusqu'au jour où ce n'est plus du pain grillé.

Je repense à ce détecteur chaque fois que je m'apprête à ajouter un message dans une interface. Personne ne l'avait conçu avec de mauvaises intentions, et chaque alarme était justifiée. Le problème, c'est qu'il parlait si souvent, pour si peu de choses, que les gens avaient fini par ne plus l'entendre quand cela comptait vraiment. Une voix peut finir par s'épuiser.

## Ce que coûte un message

Chaque message envoyé par une interface prélève une part de l'attention de quelqu'un, et l'attention est la seule chose qu'un visiteur vous donne sans jamais pouvoir la récupérer. Nous le percevons rarement ainsi, parce que chaque coût est minime. Un « Enregistré » qui apparaît après avoir cliqué sur Enregistrer. Une bannière en haut de la page. Une infobulle expliquant que le bouton intitulé Télécharger permet de télécharger. Une fenêtre de dialogue demandant si l'on est certain de vouloir faire ce que l'on vient précisément de faire, volontairement, de sa propre main. Rien de tout cela n'est faux. Chacun représente une toute petite taxe, dont personne n'envoie la facture. Alors personne ne voit le montant total.

Ce montant finit par apparaître ailleurs, plus tard. Une personne à qui l'on demande « Êtes-vous sûr ? » quarante fois par semaine apprend à répondre sans lire. Et la quarante-et-unième fois, celle où la question est réellement importante, reçoit exactement le même clic que les autres. C'est nous qui lui avons appris à faire cela. Poliment, une fenêtre de dialogue après l'autre.

> Chaque mot prononcé par une interface rend le suivant un peu plus facile à ignorer.

## Deux formes de silence

C'est la partie la plus simple de l'argument, mais elle peut aussi devenir dangereuse si on la prend isolément, car elle pousse à aller trop loin. Le silence n'est pas une vertu en soi. Il en existe deux formes, et vues de l'extérieur, elles se ressemblent parfaitement.

Il y a d'abord le silence d'un bon serveur. Il remplit votre verre pendant que vous êtes en pleine conversation, sans le signaler. Vous remarqueriez s'il cessait de le faire. La salle est calme parce que tout se passe bien et que chacun peut le constater. Et ce silence dit : je vous fais confiance pour voir ce qui se passe devant vous.

Puis il y a le silence de quelqu'un qui a quitté la pièce. Un formulaire qui ne s'envoie pas et ne vous donne aucune explication. Une sauvegarde qui n'a jamais eu lieu. Un paiement effectué deux fois. Aucun son, aucun signe, personne pour répondre. Et ce silence ne dit absolument rien, parce qu'il n'y a plus personne pour le faire.

Ce qui les distingue, ce n'est pas le fait de parler ou non. C'est ce que la personne sait déjà. Si le résultat est visible à l'écran, alors l'écran a déjà parlé : l'article est dans le panier, le panneau s'est fermé, le texte apparaît exactement là où il a été saisi. Le répéter relève d'une forme de nervosité. Mais lorsqu'un événement s'est produit sans que la personne puisse le voir, sans qu'elle en soit à l'origine, ou sans possibilité de revenir en arrière, alors l'interface lui doit une phrase. Une phrase simple, dite une seule fois.

## Demander, ou permettre de revenir en arrière

Il existe une manière plus discrète de traiter les gens que de leur demander systématiquement la permission : les laisser agir tout en gardant la possibilité de revenir en arrière. Ce sont deux façons de voir les choses très différentes. Demander avant d'agir revient à dire : je ne vous fais pas tout à fait confiance, et je ne suis pas certain de me faire confiance non plus. Permettre d'annuler, c'est dire : allez-y, nous pourrons revenir en arrière. Aza Raskin l'avait résumé en une phrase il y a des années : ne jamais utiliser un avertissement quand on veut simplement proposer une fonction d'annulation.

Je réserve les questions aux situations qui ne permettent aucun retour en arrière. Et dans ces cas-là, j'explique clairement ce qui sera perdu, une seule fois, sans détour. Si je ne pose la question que lorsque c'est vraiment nécessaire, alors elle conserve tout son sens.

## Une page peut s'exprimer sans rien dire

Une grande partie de ce qu'une interface communique ne passe jamais par des mots. Sur mon site, les titres des sections sont placés dans la colonne de gauche, alignés avec le texte qu'ils introduisent. Il n'est donc pas nécessaire d'ajouter une indication disant « Commencez ici ». Les titres ne sont pas cliquables et ne portent aucune petite icône d'ancre, parce que personne ne leur a demandé de l'être. La taille, la graisse et l'espacement peuvent accomplir l'essentiel du travail que les légendes, les flèches et les badges remplissent sur des pages plus bruyantes.

Lorsque je me surprends à vouloir ajouter une ligne explicative à un écran, je commence par regarder la hiérarchie visuelle. La plupart du temps, cette ligne ne fait que compenser une mise en page qui n'a pas fait son travail.

## À qui s'adresse le silence ?

Le silence n'a jamais tout à fait le même sens pour tout le monde. Le bouton Fermer de mon site en est le plus petit exemple. Avec une souris et un clavier, il affiche « Fermer » et mentionne la touche Échap. Sur une tablette, le mot suffit. Sur un téléphone, où il n'y a pas de clavier auquel faire référence, il prend la forme d'une croix. On ne présente pas un raccourci à quelqu'un qui ne peut pas l'utiliser. C'est exactement la même idée que tout ce qui précède, à l'échelle d'un seul bouton : s'adresser à la personne qui est réellement là.

Il en va de même pour les personnes qui ne regardent pas l'écran. Un message qui disparaît progressivement parce que les yeux n'en ont plus besoin doit parfois malgré tout parvenir à quelqu'un qui n'utilise pas du tout sa vue. Ce qui est silencieux pour les yeux ne l'est pas nécessairement pour tout le monde. Et si quelque chose a changé sans que personne puisse le voir, quelqu'un doit tout de même en être informé.

## Revenons au détecteur

La solution n'a jamais été de rendre l'alarme plus forte, ni de retirer sa pile. Il fallait simplement lui apprendre à faire la différence entre du pain grillé et un incendie. C'est exactement ce que j'attends d'une interface : ni beaucoup de mots, ni aucun mot. Seulement ceux qui comptent, au moment où ils comptent. Et, le reste du temps, un silence auquel les gens ont de bonnes raisons de faire confiance.
