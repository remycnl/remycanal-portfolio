<script setup lang="ts">
import { LEGAL } from "@/constants/legal"

const { t, locale } = useI18n()
const localePath = useLocalePath()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "right", mobile: "top" },
	loaderTheme: "dark",
})
</script>

<template>
	<LegalPage
		:title="t('legal.notice.title')"
		:description="t('legal.notice.description')"
		noindex
		:updated-iso="LEGAL.updatedIso"
	>
		<template v-if="locale === 'fr'">
			<p>
				Les présentes mentions légales s'appliquent au site {{ LEGAL.url }}, conformément
				à la loi française du 21 juin 2004 pour la confiance dans l'économie numérique
				(LCEN).
			</p>

			<h2>Éditeur</h2>
			<p>
				Le site est édité par <strong>{{ LEGAL.legalName }}</strong>, entrepreneur
				individuel (EI) exerçant en micro-entreprise, immatriculé au Registre national des
				entreprises (RNE).
			</p>
			<ul>
				<li>SIREN : {{ LEGAL.siren }} · SIRET : {{ LEGAL.siret }}</li>
				<li>TVA : non applicable, art. 293 B du Code général des impôts (CGI)</li>
				<li>
					E-mail : <a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>
				</li>
				<li v-if="LEGAL.phone">Téléphone : {{ LEGAL.phone }}</li>
				<li v-if="LEGAL.address">Adresse : {{ LEGAL.address }}</li>
				<li v-else>Adresse postale : communiquée sur demande écrite par e-mail.</li>
			</ul>

			<h2>Directeur de la publication</h2>
			<p>{{ LEGAL.name }}.</p>

			<h2>Hébergement</h2>
			<p>
				Le site est hébergé par {{ LEGAL.host.name }}, {{ LEGAL.host.address }}, téléphone
				{{ LEGAL.host.phone }} (<a :href="LEGAL.host.url" rel="noopener" target="_blank"
					>vercel.com</a
				>). Le nom de domaine et la messagerie sont fournis par {{ LEGAL.registrar }}.
			</p>

			<template v-if="LEGAL.insurer">
				<h2>Assurance responsabilité civile professionnelle</h2>
				<p>
					L'éditeur est couvert par une assurance de responsabilité civile professionnelle
					auprès de {{ LEGAL.insurer }}, souscrite via {{ LEGAL.broker }}.
				</p>
			</template>

			<h2>Propriété intellectuelle</h2>
			<p>
				Tous les éléments de ce site, notamment les textes, le code source, la conception
				UI et graphique, les animations, les modèles 3D, les illustrations, les logos, les
				stickers, les photographies, la structure et la compilation de son contenu, sont
				la propriété exclusive de {{ LEGAL.name }}, sauf mention d'un tiers (voir les
				<NuxtLink :to="localePath('/credits')">crédits</NuxtLink>). Ils sont protégés par
				le Code de la propriété intellectuelle et par les traités internationaux.
			</p>
			<p>
				Toute reproduction, représentation, adaptation, extraction ou réutilisation,
				totale ou partielle, par quelque moyen que ce soit, sans autorisation écrite
				préalable, est interdite et peut constituer une contrefaçon. Les noms, logos et
				marques de tiers appartiennent à leurs propriétaires respectifs.
			</p>

			<h2>Liens hypertextes</h2>
			<p>
				Les liens vers la page d'accueil ou vers une page de ce site sont les bienvenus, à
				condition que le contenu ne soit ni encadré, ni altéré, ni présenté de façon
				trompeuse. Je ne suis pas responsable du contenu des sites tiers vers lesquels ce
				site renvoie, et un lien ne vaut pas approbation.
			</p>

			<h2>Responsabilité</h2>
			<p>
				Je m'efforce de maintenir des informations exactes et à jour, mais je ne peux
				garantir qu'elles soient complètes ou exemptes d'erreurs. Le site peut être
				modifié, suspendu ou supprimé à tout moment. Je ne suis pas responsable des
				dommages directs ou indirects résultant de son utilisation ou de son
				indisponibilité temporaire.
			</p>

			<h2>Signalement de contenu</h2>
			<p>
				Pour signaler un contenu que vous estimez illicite ou portant atteinte à vos
				droits, écrivez à <a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a> en
				indiquant votre identité, l'URL exacte, une description du contenu et les motifs
				de votre demande.
			</p>

			<h2>Données personnelles et cookies</h2>
			<p>
				Le traitement des données personnelles, y compris les cookies, est décrit dans la
				<NuxtLink :to="localePath('/privacy-policy')"
					>politique de confidentialité</NuxtLink
				>.
			</p>

			<h2>Accessibilité</h2>
			<p>
				Je m'efforce de rendre ce site utilisable par le plus grand nombre. Si vous
				rencontrez un problème d'accessibilité, contactez-moi par e-mail et je ferai de
				mon mieux pour vous aider.
			</p>

			<h2>Droit applicable</h2>
			<p>
				Les présentes mentions légales sont régies par le droit français. L'utilisation du
				site est également soumise aux
				<NuxtLink :to="localePath('/terms')">conditions générales</NuxtLink>.
			</p>
		</template>

		<template v-else>
			<p>
				This legal notice applies to the website {{ LEGAL.url }}, in accordance with the
				French law of 21 June 2004 on confidence in the digital economy (LCEN).
			</p>

			<h2>Publisher</h2>
			<p>
				The website is published by <strong>{{ LEGAL.legalName }}</strong>, sole
				proprietor (entrepreneur individuel, EI) operating a micro-enterprise, registered
				with the French National Business Register (RNE).
			</p>
			<ul>
				<li>SIREN: {{ LEGAL.siren }} · SIRET: {{ LEGAL.siret }}</li>
				<li>VAT: not applicable, art. 293 B of the French General Tax Code (CGI)</li>
				<li>
					Email: <a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>
				</li>
				<li v-if="LEGAL.phone">Phone: {{ LEGAL.phone }}</li>
				<li v-if="LEGAL.address">Address: {{ LEGAL.address }}</li>
				<li v-else>Postal address: provided on written request by email.</li>
			</ul>

			<h2>Publication director</h2>
			<p>{{ LEGAL.name }}.</p>

			<h2>Hosting</h2>
			<p>
				The website is hosted by {{ LEGAL.host.name }}, {{ LEGAL.host.address }}, phone
				{{ LEGAL.host.phone }} (<a :href="LEGAL.host.url" rel="noopener" target="_blank"
					>vercel.com</a
				>). The domain name and the mailbox are provided by {{ LEGAL.registrar }}.
			</p>

			<template v-if="LEGAL.insurer">
				<h2>Professional liability insurance</h2>
				<p>
					The publisher holds professional liability insurance with
					{{ LEGAL.insurer }}, arranged through {{ LEGAL.broker }}.
				</p>
			</template>

			<h2>Intellectual property</h2>
			<p>
				All elements of this website, including texts, source code, UI and graphic design,
				animations, 3D models, illustrations, logos, stickers, photographs, the structure
				and the compilation of its content, are the exclusive property of
				{{ LEGAL.name }}, except where a third party is credited (see
				<NuxtLink :to="localePath('/credits')">Credits</NuxtLink>). They are protected by
				the French Intellectual Property Code and by international treaties.
			</p>
			<p>
				Any reproduction, representation, adaptation, extraction or reuse, in whole or in
				part, by any means, without prior written permission, is prohibited and may
				constitute infringement. Third-party names, logos and trademarks belong to their
				respective owners.
			</p>

			<h2>Hyperlinks</h2>
			<p>
				Links to the home page or to a page of this website are welcome, provided the
				content is not framed, altered or presented misleadingly. I am not responsible for
				the content of third-party websites linked from this site, and a link does not
				imply endorsement.
			</p>

			<h2>Liability</h2>
			<p>
				I make reasonable efforts to keep the information accurate and up to date, but
				cannot guarantee that it is complete or error-free. The website may be modified,
				suspended or removed at any time. I am not liable for any direct or indirect
				damage resulting from its use or from the temporary unavailability of the website.
			</p>

			<h2>Reporting content</h2>
			<p>
				To report content you believe is unlawful or infringes your rights, write to
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a> with your identity, the
				exact URL, a description of the content and the grounds for your request.
			</p>

			<h2>Personal data and cookies</h2>
			<p>
				The processing of personal data, including cookies, is described in the
				<NuxtLink :to="localePath('/privacy-policy')">privacy policy</NuxtLink>.
			</p>

			<h2>Accessibility</h2>
			<p>
				I strive to make this website usable by as many people as possible. If you
				encounter an accessibility issue, please contact me by email and I will do my best
				to help.
			</p>

			<h2>Governing law</h2>
			<p>
				This legal notice is governed by French law. Use of the website is also subject to
				the
				<NuxtLink :to="localePath('/terms')">terms</NuxtLink>.
			</p>
		</template>
	</LegalPage>
</template>
