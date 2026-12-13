---
title: L'IA n'a pas de problème de biais. L'humanité, si.
description: Les biais de l'IA sont un miroir, pas un bug. Trois histoires, du recrutement aux hôpitaux en passant par les tribunaux, et ce qu'elles révèlent des sociétés qui ont produit ces données.
author: Rémy Canal
date: 2026-09-17
image: /blog/ai-does-not-have-a-bias-problem/cover.jpg
width: 7200
height: 4050
tags:
  - IA
  - Éthique
  - Société
---

Tous les quelques mois, une nouvelle étude révèle qu'un système d'IA traite certaines personnes de manière injuste. On parle alors d'un problème de biais, comme si le défaut se trouvait à l'intérieur de la machine. Pourtant, une machine n'a pas de préjugés qui lui soient propres. Elle ne fait que reproduire les nôtres, avec une parfaite régularité.

## Un CV qui a appris qui mérite d'être recruté

En 2018, Reuters révélait qu'Amazon avait abandonné un outil expérimental de recrutement. Les ingénieurs l'avaient entraîné à partir de dix années de CV envoyés à l'entreprise. La plupart provenaient d'hommes, ce qui en dit long sur l'industrie technologique. L'outil en avait tiré une conclusion évidente : un bon candidat ressemble aux personnes qui ont été recrutées auparavant. Il a commencé à pénaliser les CV contenant le mot « féminin », comme dans « capitaine du club d'échecs féminin ». Il dévalorisait également les diplômées de deux universités réservées aux femmes.

Personne n'avait écrit de règle sexiste. Personne n'en avait besoin. Cette règle était déjà là, inscrite dans des années de décisions de recrutement bien réelles.

Les ingénieurs ont une expression pour désigner les mauvais résultats : « garbage in, garbage out », autrement dit, des données médiocres produisent des résultats médiocres. C'est rassurant, car cela permet de rejeter la faute sur les données d'entrée. Mais ici, ces données n'étaient pas mauvaises. Elles reflétaient fidèlement le comportement d'une industrie. Le modèle n'avait pas mal interprété notre monde. Il l'avait parfaitement compris.

## Une facture n'est pas une maladie

En 2019, des chercheurs publiaient dans la revue _Science_ une étude sur un algorithme utilisé auprès de millions de patients aux États-Unis pour déterminer qui devait bénéficier de soins supplémentaires. Il classait les patients selon le coût prévisionnel de leurs soins, en partant du principe que les personnes les plus malades coûtaient davantage.

Mais les patients noirs dépensent moins en soins de santé que les patients blancs tout aussi malades, pour des raisons qui tiennent notamment à l'accès aux soins, aux assurances, à la distance et à la méfiance envers le système médical. L'algorithme voyait des factures moins élevées et en déduisait des besoins moins importants. À score de risque égal, les patients noirs étaient pourtant considérablement plus malades.

La couleur de peau n'avait jamais été utilisée comme donnée d'entrée. L'inégalité avait simplement transité par la facture. C'est précisément le genre de biais le plus difficile à détecter, parce qu'il se dissimule derrière des chiffres qui semblent neutres : revenus, codes postaux, dépenses, arrestations. Chacun d'eux porte en lui une histoire. Donnez-les à une machine, et cette histoire ressort sous l'apparence des mathématiques.

## La justice dans un tableur

En 2016, ProPublica enquêtait sur COMPAS, un score utilisé par les tribunaux américains pour estimer le risque de récidive d'un prévenu. Les prévenus noirs qui n'avaient finalement pas récidivé étaient à tort classés à haut risque presque deux fois plus souvent que les prévenus blancs. L'entreprise répondait que ses scores étaient tout aussi précis pour les deux groupes : un même score correspondait à une même probabilité de récidive, quelle que soit la personne concernée.

Les deux affirmations étaient vraies. Des mathématiciens ont ensuite démontré que lorsque deux groupes n'ont pas le même taux de récidive enregistré, il est impossible de satisfaire simultanément toutes les définitions de l'équité, à moins que la prédiction ne soit parfaite.

C'est là que l'histoire quitte le laboratoire. Ces taux enregistrés proviennent des statistiques d'arrestation, qui reflètent en partie les endroits où la police a choisi de regarder. Cela dépend de décisions concernant les quartiers, les budgets et les priorités, qui sont politiques, même si personne ne les présente comme telles. L'outil a appris à partir des conséquences de décennies de choix sur les personnes placées sous surveillance, avant de contribuer à décider qui pouvait être libéré.

Et la question qu'il nous oblige à poser n'a rien de technique. Quelle erreur est la plus grave : maintenir en prison quelqu'un qui n'aurait pas récidivé, ou libérer quelqu'un qui récidivera ? C'est à une société d'y répondre, et plusieurs réponses peuvent se défendre. Pendant des siècles, nous nous en sommes accommodés en laissant cette question dans le flou, entre le pouvoir d'appréciation des juges et les zones grises de la loi. Un programme ne peut pas se permettre ce flou. Quelqu'un doit inscrire la réponse sous forme de chiffre, et tout le monde peut alors la lire.

## Ce qui est n'est pas ce qui devrait être

Le philosophe David Hume avait remarqué qu'on ne peut pas déduire un « devoir être » d'un simple « être ». Un ensemble de faits sur le monde ne nous dit pas comment le monde devrait être.

Un jeu de données est une trace de ce qui s'est passé. En entraînant un modèle à partir de ces données et en qualifiant son résultat d'objectif, on suppose discrètement que ce qui s'est passé était acceptable. Lorsque ce n'était pas le cas, le modèle n'a aucun moyen de le savoir. Nous seuls le pouvons, à condition de le dire.

> Un modèle n'invente pas nos valeurs. Il en hérite, puis les applique des millions de fois par jour.

## Un miroir qui nous répond

Le miroir a ses limites, car ces systèmes ne restent pas immobiles. La police intervient là où des crimes ont été enregistrés, puis en enregistre davantage aux mêmes endroits. Un fil d'actualité nous montre ce sur quoi nous avons cliqué, alors nous continuons à cliquer sur les mêmes contenus. Le reflet devient une boucle, et cette boucle commence à façonner ce qu'elle était censée simplement montrer.

Il est tentant de considérer tout cela comme un défaut à corriger lors de la prochaine mise à jour. Parler de « biais de l'IA » permet de garder le problème à distance et de le faire appartenir à quelqu'un d'autre : aux ingénieurs, au fournisseur, à l'algorithme. Techniquement, les trois histoires précédentes n'ont rien en commun. Ce qui les relie, c'est nous : nos politiques de recrutement, nos hôpitaux et nos tribunaux, chacun avec sa propre histoire, jamais vraiment refermée.

## Ce qui doit changer

Je conçois des interfaces, ces écrans où les résultats d'un modèle se transforment en décisions : un score, un classement, une recommandation. C'est un petit espace où intervenir, mais c'est précisément là que l'on décide si un jugement reste invisible ou s'il est présenté à une personne capable de le remettre en question. Toute personne qui travaille à cet endroit devrait se demander ce que le système mesure réellement, qui est absent des données et de la salle où les décisions se prennent, et qui en paie le prix lorsqu'il se trompe.

Les décisions les plus importantes ne concernent pas uniquement les ingénieurs. Définir ce qui est juste est une question qui appartient aux citoyens, aux tribunaux, aux législateurs et aux personnes qui subissent directement ces décisions. Cela l'a toujours été.

Un modèle peut être réentraîné en une semaine. Les hôpitaux, les tribunaux et les politiques de recrutement qui l'ont façonné mettront bien plus longtemps à changer. Mais pour une fois, le problème est écrit noir sur blanc, sous forme de chiffres, à la vue de tous. C'est inconfortable, et je pense que c'est la chose la plus utile que ces systèmes nous aient apportée jusqu'à présent.
