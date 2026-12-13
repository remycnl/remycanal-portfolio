<script setup lang="ts">
import { LEGAL } from "@/constants/legal"

const { t, locale } = useI18n()
const localePath = useLocalePath()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "bottom", mobile: "top" },
	loaderTheme: "dark",
})

const jurisdiction = computed(() =>
	LEGAL.court
		? t("legal.jurisdiction.court", { court: LEGAL.court })
		: t("legal.jurisdiction.default")
)
</script>

<template>
	<LegalPage
		:title="t('legal.terms.title')"
		:description="t('legal.terms.description')"
		noindex
		:updated-iso="LEGAL.updatedIso"
	>
		<template v-if="locale === 'fr'">
			<p>
				<a href="#website-terms">La partie A</a> porte sur l'utilisation de ce site.
				<a href="#services-terms">La partie B</a> s'applique aux services fournis par
				{{ LEGAL.legalName }}.
			</p>

			<h2 id="website-terms">Partie A. Conditions d'utilisation du site</h2>
			<h3>A1. Acceptation</h3>
			<p>
				En naviguant sur ce site, vous acceptez les présentes conditions. Si vous n'êtes
				pas d'accord, veuillez cesser de l'utiliser.
			</p>
			<h3>A2. Propriété intellectuelle</h3>
			<p>
				Le contenu de ce site est protégé et reste la propriété de {{ LEGAL.name }}, sauf
				mention d'un tiers (voir les
				<NuxtLink :to="localePath('/legal-notice')">mentions légales</NuxtLink> et les
				<NuxtLink :to="localePath('/credits')">crédits</NuxtLink>). Aucune licence n'est
				accordée au-delà d'une consultation personnelle et non commerciale. Les projets
				présentés sur ce site le sont avec l'accord de leurs propriétaires.
			</p>
			<h3>A3. Utilisation acceptable</h3>
			<p>
				Vous vous engagez à ne pas perturber ni surcharger le site, à ne pas tenter d'y
				accéder sans autorisation, à ne pas en extraire le contenu à grande échelle, et à
				ne pas utiliser le formulaire de contact pour envoyer du spam ou des contenus
				illicites, trompeurs ou malveillants.
			</p>
			<h3>A4. Formulaire de contact</h3>
			<p>
				Les messages envoyés via le formulaire de contact doivent être exacts et de bonne
				foi. L'envoi d'un message ne crée aucun contrat et je ne suis pas tenu d'y
				répondre. Les données personnelles sont traitées comme décrit dans la
				<NuxtLink :to="localePath('/privacy-policy')"
					>politique de confidentialité</NuxtLink
				>.
			</p>
			<h3>A5. Témoignages</h3>
			<p>
				En envoyant un témoignage, vous garantissez en être l'auteur et détenir les droits
				sur le dessin et la photo. Vous m'autorisez gratuitement à le publier et à le
				traduire sur ce site, pendant 3 ans au maximum. Je le relis avant publication, en
				principe sous 30 jours, sans vérifier l'existence d'une collaboration. Je peux
				refuser un contenu illicite, injurieux, publicitaire, hors sujet ou portant
				atteinte aux droits d'un tiers. Seules les fautes peuvent être corrigées, sans
				changer le sens. Les témoignages sont classés du plus récent au plus ancien. Vous
				pouvez demander un retrait, ou le motif d'un refus, à
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>.
			</p>
			<h3>A6. Disponibilité et compatibilité</h3>
			<p>
				Le site utilise WebGL, la 3D et des animations qui peuvent ne pas fonctionner sur
				tous les appareils ou navigateurs. Il est fourni « en l'état », sans garantie de
				disponibilité continue ni d'absence d'erreurs, et je peux le modifier, le
				suspendre ou le supprimer à tout moment.
			</p>
			<h3>A7. Liens externes</h3>
			<p>
				Les liens vers des sites tiers sont fournis par commodité. Je ne les contrôle pas
				et ne suis pas responsable de leur contenu ni de leurs pratiques.
			</p>
			<h3>A8. Responsabilité</h3>
			<p>
				Dans toute la mesure permise par la loi, je ne suis pas responsable des dommages
				résultant de l'utilisation ou de l'impossibilité d'utiliser ce site.
			</p>
			<h3>A9. Modifications</h3>
			<p>
				Ces conditions peuvent être mises à jour à tout moment. La version en vigueur est
				celle publiée sur cette page.
			</p>
			<h3>A10. Divisibilité et droit applicable</h3>
			<p>
				Si une disposition est jugée invalide, les autres restent en vigueur. Les
				présentes conditions sont régies par le droit français.
			</p>

			<h2 id="services-terms">Partie B. Conditions de service</h2>
			<h3>B1. Définitions et champ d'application</h3>
			<p>
				Les présentes conditions s'appliquent à tous les services de développement web, de
				design, d'intégration, d'optimisation et de maintenance (les « Services ») fournis
				par {{ LEGAL.legalName }} (le « Prestataire ») à ses clients (le « Client »). Un
				devis ou un contrat signé par les deux parties peut prévoir des conditions
				particulières, qui prévalent sur les présentes. Les conditions générales du Client
				ne s'appliquent pas, sauf acceptation écrite du Prestataire.
			</p>
			<h3>B2. Clients professionnels uniquement</h3>
			<p>
				Les Services sont fournis
				<strong>exclusivement à des clients agissant à des fins professionnelles</strong>,
				tels que les entreprises, associations et professionnels indépendants, et non à
				des consommateurs. En passant commande, le Client confirme agir dans le cadre de
				son activité professionnelle et communique son numéro SIREN, de TVA ou
				d'immatriculation.
			</p>
			<!--
				À METTRE DANS CHAQUE DEVIS :
				"Le client commande pour son activité professionnelle. N° SIREN / TVA / immatriculation : ______"
				Assurance RC Pro : couverture monde entier hors USA/Canada. Sans extension Orus, évite les clients USA/Canada.
			-->
			<h3>B3. Devis et commandes</h3>
			<p>
				Les devis sont gratuits et valables 30 jours. La commande est ferme dès que le
				Client signe le devis ou le confirme par écrit, et verse l'acompte lorsqu'il est
				demandé. Toute modification du périmètre est convenue par écrit et peut modifier
				le prix et les délais.
			</p>
			<h3>B4. Prix et facturation</h3>
			<ul>
				<li>Les prix sont en euros. TVA non applicable, art. 293 B du CGI.</li>
				<li>
					Les factures sont émises par voie électronique. Le Client communique son SIREN,
					sa dénomination sociale et son adresse de facturation.
				</li>
				<li>
					Les noms de domaine, l'hébergement, les licences, les extensions et autres frais
					de tiers sont à la charge du Client.
				</li>
			</ul>
			<h3>B5. Paiement</h3>
			<ul>
				<li>
					Un acompte de 30 % est dû à la commande et le solde est payable sous 30 jours à
					compter de la date de facture.
				</li>
				<li>
					Tout retard de paiement entraîne de plein droit, sans mise en demeure préalable,
					une pénalité égale à trois fois le taux d'intérêt légal ainsi qu'une indemnité
					forfaitaire de recouvrement de 40 €, outre tous frais de recouvrement
					supplémentaires effectivement engagés.
				</li>
				<li>
					Le Prestataire peut suspendre les travaux et retarder la livraison jusqu'au
					paiement des sommes dues.
				</li>
			</ul>
			<h3>B6. Délais et livraison</h3>
			<p>
				Les délais sont indicatifs et dépendent de la transmission par le Client des
				contenus, retours et validations dans les temps. Tout retard du côté du Client
				prolonge les délais d'autant.
			</p>
			<h3>B7. Acceptation et révisions</h3>
			<p>
				Le prix comprend deux séries de révisions dans le périmètre convenu. Le Client
				dispose de 7 jours ouvrés après la livraison pour signaler les défauts par écrit ;
				passé ce délai, les livrables sont réputés acceptés. Tout travail supplémentaire
				est facturé séparément.
			</p>
			<h3>B8. Obligations du Client</h3>
			<p>
				Le Client fournit en temps utile des informations, contenus et accès exacts, et
				garantit détenir les droits nécessaires sur les éléments qu'il fournit (textes,
				images, logos, polices, etc.). Le Client est responsable de la conformité légale
				de ses propres contenus, produits et activités.
			</p>
			<h3>B9. Propriété intellectuelle</h3>
			<ul>
				<li>
					Les droits sur les livrables créés spécifiquement pour le Client lui sont cédés
					après paiement intégral, pour l'étendue et la durée indiquées dans le devis ou,
					à défaut, pour la durée légale des droits et pour les besoins du projet.
				</li>
				<li>
					Le Prestataire conserve la propriété de ses outils, codes, composants, modèles
					et savoir-faire préexistants, et concède au Client une licence non exclusive
					pour les utiliser tels qu'intégrés aux livrables.
				</li>
				<li>
					Les composants open source et de tiers restent soumis à leurs propres licences.
				</li>
				<li>
					Jusqu'au paiement intégral, le Client n'a aucun droit d'utiliser les livrables.
				</li>
			</ul>
			<h3>B10. Portfolio et mention</h3>
			<p>
				Sauf opposition écrite du Client, le Prestataire peut présenter le projet dans son
				portfolio et ses études de cas, et placer un crédit discret avec un lien sur le
				site du Client.
			</p>
			<h3>B11. Garantie et maintenance</h3>
			<p>
				Les défauts de l'ouvrage livré sont corrigés gratuitement pendant 30 jours après
				la livraison, à condition que l'ouvrage n'ait pas été modifié par un tiers. La
				maintenance continue n'est fournie que dans le cadre d'un accord distinct. Le
				Prestataire ne fournit pas de services d'hébergement et n'est pas responsable des
				services des prestataires tiers choisis par le Client.
			</p>
			<h3>B12. Sous-traitance</h3>
			<p>
				Le Prestataire peut recourir à des sous-traitants, reste responsable de leur
				travail et exige d'eux le respect de la confidentialité.
			</p>
			<h3>B13. Confidentialité</h3>
			<p>
				Chaque partie garde confidentielles les informations non publiques reçues de
				l'autre dans le cadre des Services, pendant le contrat et trois ans après son
				terme, sauf divulgation exigée par la loi.
			</p>
			<h3>B14. Données personnelles</h3>
			<p>
				Le Prestataire traite les données personnelles comme décrit dans la
				<NuxtLink :to="localePath('/privacy-policy')"
					>politique de confidentialité</NuxtLink
				>. Lorsque le Prestataire traite des données personnelles pour le compte du
				Client, un accord de sous-traitance des données est disponible sur demande.
			</p>
			<h3>B15. Responsabilité et assurance</h3>
			<p>
				Le Prestataire est tenu d'une obligation de moyens. Sa responsabilité totale pour
				toute réclamation relative à un projet est limitée aux honoraires versés pour ce
				projet, et il n'est pas responsable des dommages indirects ou consécutifs tels que
				la perte de chiffre d'affaires, de données ou d'opportunité. Le Prestataire est
				couvert par une assurance de responsabilité civile professionnelle. Ces limites ne
				s'appliquent pas lorsque la loi les interdit.
			</p>
			<h3>B16. Force majeure</h3>
			<p>
				Aucune des parties n'est responsable d'un manquement causé par un événement
				échappant à son contrôle raisonnable.
			</p>
			<h3>B17. Annulation et résiliation</h3>
			<p>
				En cas d'annulation par le Client, les travaux réalisés et l'acompte restent dus.
				Chaque partie peut résilier le contrat en cas de manquement grave non corrigé dans
				les 15 jours suivant une notification écrite ; les travaux réalisés jusqu'à la
				date de résiliation sont alors facturés.
			</p>
			<h3>B18. Indépendance</h3>
			<p>
				Le Prestataire agit en tant que professionnel indépendant. Rien ne crée de lien de
				subordination, de mandat ou de société, et le Prestataire reste libre de
				travailler pour d'autres clients.
			</p>
			<h3>B19. Notifications et communication électronique</h3>
			<p>
				Les notifications et accords peuvent être donnés et acceptés par e-mail, qui fait
				foi entre les parties.
			</p>
			<h3>B20. Dispositions générales</h3>
			<p>
				Si une disposition est jugée invalide, les autres restent en vigueur. Les
				présentes conditions et le devis signé constituent l'intégralité de l'accord et
				remplacent toute discussion antérieure. Aucune des parties ne peut céder le
				contrat sans l'accord de l'autre. Le fait de ne pas faire valoir un droit
				n'emporte pas renonciation.
			</p>
			<h3>B21. Droit applicable et juridiction</h3>
			<p>
				Le droit français s'applique. Les parties recherchent d'abord une solution
				amiable. À défaut, tout litige relève de la compétence de {{ jurisdiction }}.
			</p>
		</template>

		<template v-else>
			<p>
				<a href="#website-terms">Part A</a> covers the use of this website.
				<a href="#services-terms">Part B</a> applies to services provided by
				{{ LEGAL.legalName }}.
			</p>

			<h2 id="website-terms">Part A. Website terms of use</h2>
			<h3>A1. Acceptance</h3>
			<p>
				By browsing this website you accept these terms. If you do not agree, please stop
				using it.
			</p>
			<h3>A2. Intellectual property</h3>
			<p>
				The content of this website is protected and remains the property of
				{{ LEGAL.name }}, except where a third party is credited (see the
				<NuxtLink :to="localePath('/legal-notice')">legal notice</NuxtLink> and
				<NuxtLink :to="localePath('/credits')">credits</NuxtLink>). No licence is granted
				beyond personal, non-commercial viewing. Projects shown on this website are
				presented with the consent of their owners.
			</p>
			<h3>A3. Acceptable use</h3>
			<p>
				You agree not to disrupt or overload the website, attempt unauthorised access,
				extract its content at scale, or use the contact form to send spam, unlawful,
				misleading or malicious content.
			</p>
			<h3>A4. Contact form</h3>
			<p>
				Messages sent through the contact form must be accurate and sent in good faith.
				Sending a message does not create a contract, and I am not obliged to reply.
				Personal data is handled as described in the
				<NuxtLink :to="localePath('/privacy-policy')">privacy policy</NuxtLink>.
			</p>
			<h3>A5. Testimonials</h3>
			<p>
				By sending a testimonial, you confirm that you wrote it and hold the rights to the
				drawing and photo. You allow me, free of charge, to publish and translate it on
				this website for up to 3 years. I review it before publication, usually within 30
				days, without checking that we actually worked together. I may reject content that
				is unlawful, abusive, promotional, off-topic or infringes third-party rights. Only
				typos may be corrected, without changing the meaning. Testimonials are sorted from
				newest to oldest. To request removal, or the reason for a rejection, write to
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>.
			</p>
			<h3>A6. Availability and compatibility</h3>
			<p>
				The website uses WebGL, 3D and animations that may not work on every device or
				browser. It is provided “as is”, without any guarantee of continuous availability
				or absence of errors, and I may modify, suspend or remove it at any time.
			</p>
			<h3>A7. External links</h3>
			<p>
				Links to third-party websites are provided for convenience. I do not control them
				and am not responsible for their content or practices.
			</p>
			<h3>A8. Liability</h3>
			<p>
				To the fullest extent permitted by law, I am not liable for any damage resulting
				from the use of, or the inability to use, this website.
			</p>
			<h3>A9. Changes</h3>
			<p>
				These terms may be updated at any time. The version in force is the one published
				on this page.
			</p>
			<h3>A10. Severability and governing law</h3>
			<p>
				If a provision is found invalid, the others remain in force. These terms are
				governed by French law.
			</p>

			<h2 id="services-terms">Part B. Terms of service</h2>
			<h3>B1. Definitions and scope</h3>
			<p>
				These terms apply to all web development, design, integration, optimisation and
				maintenance services (the “Services”) provided by {{ LEGAL.legalName }} (the
				“Provider”) to its clients (the “Client”). A quote or contract signed by both
				parties may set specific terms, which prevail over these terms. The Client's own
				general terms do not apply unless the Provider accepts them in writing.
			</p>
			<h3>B2. Professional clients only</h3>
			<p>
				The Services are provided
				<strong>exclusively to clients acting for professional purposes</strong>, such as
				companies, associations and self-employed professionals, and not to consumers. By
				ordering, the Client confirms that it acts for its professional activity and
				provides its SIREN, VAT or registration number.
			</p>
			<!--
				À METTRE DANS CHAQUE DEVIS :
				"Le client commande pour son activité professionnelle. N° SIREN / TVA / immatriculation : ______"
				Assurance RC Pro : couverture monde entier hors USA/Canada. Sans extension Orus, évite les clients USA/Canada.
			-->
			<h3>B3. Quotes and orders</h3>
			<p>
				Quotes are free and valid for 30 days. The order is binding once the Client signs
				the quote or confirms it in writing, and pays the deposit where one is requested.
				Any change to the scope is agreed in writing and may change the price and
				deadlines.
			</p>
			<h3>B4. Prices and invoicing</h3>
			<ul>
				<li>
					Prices are in euros. VAT not applicable, art. 293 B of the French General Tax
					Code (CGI).
				</li>
				<li>
					Invoices are issued electronically. The Client provides its SIREN, legal name
					and billing address.
				</li>
				<li>
					Domain names, hosting, licences, plugins and other third-party costs are borne
					by the Client.
				</li>
			</ul>
			<h3>B5. Payment</h3>
			<ul>
				<li>
					A 30% deposit is due on order, and the balance is payable within 30 days of the
					invoice date.
				</li>
				<li>
					Late payment automatically triggers, without prior notice, a penalty equal to
					three times the legal interest rate and a fixed recovery fee of €40, plus any
					additional recovery costs actually incurred.
				</li>
				<li>
					The Provider may suspend work and delay delivery until overdue amounts are paid.
				</li>
			</ul>
			<h3>B6. Deadlines and delivery</h3>
			<p>
				Deadlines are estimates and depend on the Client providing content, feedback and
				approvals on time. Delays on the Client's side extend deadlines accordingly.
			</p>
			<h3>B7. Acceptance and revisions</h3>
			<p>
				The price includes two rounds of revisions within the agreed scope. The Client has
				7 business days after delivery to report defects in writing, after which the
				deliverables are deemed accepted. Additional work is quoted separately.
			</p>
			<h3>B8. Client obligations</h3>
			<p>
				The Client provides accurate information, content and access in due time, and
				guarantees that it holds the necessary rights over the materials it supplies
				(texts, images, logos, fonts and so on). The Client is responsible for the legal
				compliance of its own content, products and activities.
			</p>
			<h3>B9. Intellectual property</h3>
			<ul>
				<li>
					Rights in the deliverables specifically created for the Client are assigned to
					it upon full payment, for the scope and duration stated in the quote or, failing
					that, for the legal term of the rights and for the purposes of the project.
				</li>
				<li>
					The Provider keeps ownership of its pre-existing tools, code, components,
					templates and know-how, and grants the Client a non-exclusive licence to use
					them as embedded in the deliverables.
				</li>
				<li>
					Open-source and third-party components remain subject to their own licences.
				</li>
				<li>Until full payment, the Client has no right to use the deliverables.</li>
			</ul>
			<h3>B10. Portfolio and credit</h3>
			<p>
				Unless the Client objects in writing, the Provider may present the project in its
				portfolio and case studies, and place a discreet credit and link on the Client's
				website.
			</p>
			<h3>B11. Warranty and maintenance</h3>
			<p>
				Defects in the delivered work are fixed free of charge for 30 days after delivery,
				provided the work has not been modified by a third party. Ongoing maintenance is
				provided only under a separate agreement. The Provider does not provide hosting
				services and is not responsible for the services of third-party providers chosen
				by the Client.
			</p>
			<h3>B12. Subcontracting</h3>
			<p>
				The Provider may use subcontractors, remains responsible for their work, and
				requires them to respect confidentiality.
			</p>
			<h3>B13. Confidentiality</h3>
			<p>
				Each party keeps confidential the non-public information received from the other
				in connection with the Services, during the contract and for three years after it
				ends, except where disclosure is required by law.
			</p>
			<h3>B14. Personal data</h3>
			<p>
				The Provider processes personal data as described in the
				<NuxtLink :to="localePath('/privacy-policy')">privacy policy</NuxtLink>. Where the
				Provider processes personal data on the Client's behalf, a data processing
				agreement is available on request.
			</p>
			<h3>B15. Liability and insurance</h3>
			<p>
				The Provider is bound by an obligation of means. Its total liability for any claim
				relating to a project is limited to the fees paid for that project, and it is not
				liable for indirect or consequential damages such as loss of revenue, data or
				opportunity. The Provider holds professional liability insurance. These limits do
				not apply where the law forbids them.
			</p>
			<h3>B16. Force majeure</h3>
			<p>
				Neither party is liable for a failure caused by an event beyond its reasonable
				control.
			</p>
			<h3>B17. Cancellation and termination</h3>
			<p>
				If the Client cancels, the work performed and the deposit remain due. Either party
				may terminate the contract for a serious breach that is not remedied within 15
				days of a written notice, in which case the work performed up to the termination
				date is invoiced.
			</p>
			<h3>B18. Independence</h3>
			<p>
				The Provider acts as an independent professional. Nothing creates an employment,
				agency or partnership relationship, and the Provider is free to work for other
				clients.
			</p>
			<h3>B19. Notices and electronic communication</h3>
			<p>
				Notices and agreements may be given and accepted by email, which is valid proof
				between the parties.
			</p>
			<h3>B20. General provisions</h3>
			<p>
				If a provision is found invalid, the others remain in force. These terms and the
				signed quote form the entire agreement and replace any prior discussion. Neither
				party may assign the contract without the other's consent. A party that does not
				enforce a right does not waive it.
			</p>
			<h3>B21. Governing law and jurisdiction</h3>
			<p>
				French law applies. The parties first seek an amicable solution. Failing that, any
				dispute falls within the jurisdiction of {{ jurisdiction }}.
			</p>
		</template>
	</LegalPage>
</template>
