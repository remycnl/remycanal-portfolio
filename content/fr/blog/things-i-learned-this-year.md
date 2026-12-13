---
title: Ce que j'ai appris cette année
description: Quelques réflexions auxquelles je reviens souvent, du poids des petites décisions aux utilisateurs qui ne se comportent jamais comme dans nos maquettes.
author: Rémy Canal
date: 2026-06-21
image: /blog/things-i-learned-this-year/cover.jpg
width: 6048
height: 4032
tags:
  - Notes
  - Processus
  - Savoir-faire
---

Je n'ai pas eu de grande révélation cette année. J'aurais aimé, ça aurait fait une bien meilleure introduction. À la place, j'ai quelques idées qui sont revenues régulièrement, souvent au détour d'un après-midi ordinaire, quand un petit détail me donnait bien plus de fil à retordre qu'il n'aurait dû.

## Le poids d'une petite décision

On choisit une police. On ajoute une bibliothèque pour gagner une heure. On découpe un composant d'une certaine manière plutôt qu'une autre. Sur le moment, rien de tout ça ne semble très important. Puis, quelques mois plus tard, on réalise que la moitié du projet repose dessus.

Alors, quelles décisions méritent vraiment qu'on s'y attarde ? Certainement pas toutes, sinon rien ne serait jamais construit. Ce qui m'aide, c'est de me demander à quel point il serait difficile de revenir en arrière. Changer une couleur prend une minute. Modifier la façon dont les composants s'articulent peut prendre des semaines. Je préfère donc trancher rapidement, même imparfaitement, pour la première catégorie, et prendre davantage mon temps pour la seconde.

Le problème, c'est qu'on ne distingue pas toujours les deux au moment de décider. C'est pour ça que j'essaie de noter quelques lignes sur les raisons d'un choix, et sur ce qui pourrait me pousser à en faire un autre. Une règle devient alors une sorte de pari. Et lorsqu'une partie me semble particulièrement risquée, j'essaie de la tester en premier, avant que tout le reste ne soit construit autour.

## Concevoir aussi pour ce qui ne fonctionne pas

Nous passons énormément de temps à travailler sur la version où tout fonctionne. L'image se charge, la connexion tient, le formulaire est rempli correctement du premier coup.

Mais réfléchissez à ces moments où vous lisez vraiment ce qui s'affiche à l'écran. Souvent, c'est justement lorsqu'un problème survient. Vous venez de rédiger un long message, vous appuyez sur Envoyer et rien ne se passe. Est-il parti ? Votre texte est-il toujours là ? Si vous réessayez, sera-t-il envoyé deux fois ? À cet instant, la beauté de la page d'accueil est probablement le dernier de vos soucis.

Une page vide, une image qui ne s'affiche pas ou une connexion perdue font aussi partie de l'expérience, même si ces situations n'apparaissent jamais dans la maquette. Il faut expliquer ce qui s'est passé, conserver ce que la personne a écrit et lui montrer ce qu'elle peut faire ensuite. C'est avant tout une question de bon sens et de respect.

## La différence entre fonctionner et sembler juste

Quelque chose peut passer tous les tests et pourtant ne pas être à sa place. L'animation est fluide, mais elle semble lourde. Le site se charge rapidement, mais donne malgré tout une impression de lenteur. Difficile de créer un ticket pour ce genre de problème, alors on finit facilement par se convaincre qu'il n'existe pas.

J'ai appris à faire confiance à cette petite sensation d'inconfort, même lorsque je n'arrive pas encore à l'expliquer. Le problème, c'est qu'après avoir passé une journée sur la même page, je ne ressens parfois plus rien du tout. Alors, quand je le peux, je laisse passer une nuit. Le lendemain matin, la page que je retrouve semble appartenir à quelqu'un d'autre. Et les regards extérieurs remarquent souvent ce qu'on ne voit plus.

## Chaque raccourci mène quelque part

Je n'ai rien contre les raccourcis. Trouver une solution rapide au bon moment peut être une excellente décision, à condition de savoir ce qu'on sacrifie en échange.

Souvent, c'est du temps emprunté au futur. La bibliothèque que l'on vient d'ajouter devra être mise à jour. La solution temporaire sera toujours là au printemps prochain, et à ce moment-là, plus personne n'osera y toucher. Même une solution élégante et bien structurée peut être un raccourci : on crée une abstraction pour tous les cas que l'on imagine devoir gérer, et elle finit par n'en servir qu'un seul.

Alors j'essaie de me demander où ce choix va me mener. Si je connais la réponse et que je peux l'assumer, je me lance.

## Le problème de l'utilisateur parfait

La personne de nos maquettes est formidable. Elle lit tout, comprend chaque icône, possède un téléphone récent et une bonne connexion. Elle passe tranquillement de l'étape un à l'étape deux.

Je ne l'ai jamais rencontrée.

Les vrais utilisateurs sont dans un train, tiennent leur téléphone d'une seule main et lisent un mot sur trois. Ils ont agrandi la taille du texte. Ils naviguent au clavier. Ils quittent un paiement en plein milieu pour vérifier quelque chose. Leur nom ne rentre pas dans le champ prévu.

Ils ne font rien de travers. Ils ont simplement autre chose à gérer.

Concevoir pour eux, c'est intégrer du vrai contenu dès le début (les titres en français sont particulièrement doués pour faire exploser les mises en page) et être un peu moins fier d'un design qui ne fonctionne que dans des conditions idéales.

## Le progrès est souvent discret

Rien de tout ça ne ferait une étude de cas particulièrement impressionnante. Un meilleur nom, une dépendance en moins, un état de chargement qui dit simplement la vérité.

Mais c'est moi qui rouvrirai le projet dans trois mois, et je sentirai la différence.
