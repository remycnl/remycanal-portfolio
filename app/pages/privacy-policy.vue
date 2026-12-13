<script setup lang="ts">
import { LEGAL } from "@/constants/legal"

const { t, locale } = useI18n()

definePageMeta({
	transitionBase: "var(--color-white)",
	transitionAccent: "var(--color-violet)",
	transitionDirection: { desktop: "left", mobile: "top" },
	loaderTheme: "dark",
})
</script>

<template>
	<LegalPage
		:title="t('legal.privacy.title')"
		:description="t('legal.privacy.description')"
		noindex
		:updated-iso="LEGAL.updatedIso"
	>
		<template v-if="locale === 'fr'">
			<p>
				Je prends votre vie privée au sérieux. Cette politique explique quelles données
				personnelles sont traitées lorsque vous visitez ce site, me contactez ou
				travaillez avec moi, conformément au Règlement général sur la protection des
				données (RGPD) et à la loi Informatique et Libertés.
			</p>

			<h2>Responsable du traitement</h2>
			<p>
				Le responsable du traitement est {{ LEGAL.legalName }} (SIREN {{ LEGAL.siren }}).
				Pour toute question ou demande concernant vos données, écrivez à
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>.
			</p>

			<h2>Données traitées, finalités et bases légales</h2>
			<h3>Formulaire de contact et e-mail</h3>
			<ul>
				<li>
					Données : nom, adresse e-mail, objet, message et toute information que vous
					choisissez de partager.
				</li>
				<li>
					Finalités : répondre à votre demande et préparer une éventuelle collaboration.
				</li>
				<li>
					Base légale : mesures précontractuelles et intérêt légitime à répondre aux
					demandes.
				</li>
				<li>
					Ce site ne conserve pas les envois du formulaire. Le message est envoyé par
					e-mail via Resend vers ma messagerie hébergée chez Hostinger.
				</li>
			</ul>
			<h3>Témoignages</h3>
			<ul>
				<li>
					Données : nom, rôle (facultatif), message, dessin, photo (facultative), date
					d'envoi et traduction du message.
				</li>
				<li>Finalité : relire puis publier votre témoignage sur ce site.</li>
				<li>
					Base légale : votre consentement, que vous pouvez retirer à tout moment par
					e-mail.
				</li>
				<li>
					Conservation : 3 ans au maximum, ou jusqu'à votre demande de retrait. Les mots
					refusés sont supprimés.
				</li>
				<li>Chaque envoi m'est aussi notifié par e-mail (nom, rôle, message).</li>
			</ul>
			<h3>Clients et prospects</h3>
			<ul>
				<li>
					Données : identité et coordonnées, informations sur l'entreprise (nom, SIREN,
					numéro de TVA, adresse de facturation), détails du projet, devis, factures et
					statut des paiements.
				</li>
				<li>
					Finalités : devis, contrats, livraison des projets, facturation, comptabilité et
					relation client.
				</li>
				<li>
					Base légale : exécution d'un contrat et respect d'obligations légales
					(comptabilité, fiscalité).
				</li>
				<li>Les devis et factures sont préparés et conservés avec Tiime.</li>
			</ul>
			<h3>Mesure d'audience et de performance</h3>
			<ul>
				<li>
					Vercel Web Analytics compte les pages vues sans cookies. Les visiteurs sont
					distingués par un hachage construit à partir de la requête, valable un jour
					seulement : ils ne peuvent donc pas être suivis d'un jour à l'autre ni d'un site
					à l'autre.
				</li>
				<li>
					Vercel Speed Insights collecte des données de performance anonymes : route et
					URL, débit réseau, navigateur, type d'appareil, système d'exploitation, pays et
					métriques Web Vitals.
				</li>
				<li>
					Finalités : comprendre l'usage du site et améliorer ses performances. Base
					légale : intérêt légitime. Ces données ne sont ni croisées avec d'autres
					données, ni utilisées à des fins publicitaires, ni vendues.
				</li>
			</ul>
			<h3>Journaux d'hébergement et de sécurité</h3>
			<p>
				Pour diffuser et protéger le site, Vercel traite des données techniques telles que
				l'adresse IP, le navigateur, l'URL demandée et la date. Base légale : intérêt
				légitime à exploiter et sécuriser le site.
			</p>

			<h2>Cookies et technologies similaires</h2>
			<p>
				Ce site utilise un cookie technique nommé <code>i18n_redirected</code> afin de
				mémoriser votre préférence linguistique et de vous rediriger automatiquement vers
				la langue correspondante lors de vos prochaines visites. Ce cookie ne contient
				aucune donnée utilisée à des fins publicitaires ou de suivi. Il est exclusivement
				destiné à la personnalisation linguistique du site. Ce cookie étant utilisé
				uniquement pour une préférence linguistique, il est susceptible de bénéficier de
				l'exemption de consentement prévue par la réglementation. Aucun bandeau de cookies
				n'est donc affiché.
			</p>

			<h2>Destinataires et sous-traitants</h2>
			<p>
				Vos données ne sont accessibles qu'à moi et aux prestataires strictement
				nécessaires au fonctionnement du site et de mon activité :
			</p>
			<ul>
				<li>Vercel : hébergement, Web Analytics, Speed Insights.</li>
				<li>
					Resend : envoi des e-mails du formulaire de contact et des notifications de
					témoignages.
				</li>
				<li>Supabase : base de données et stockage des témoignages et des photos.</li>
				<li>Hostinger : nom de domaine et messagerie.</li>
				<li>Tiime : devis, facturation et comptabilité.</li>
			</ul>
			<p>
				Ces prestataires agissent en tant que sous-traitants ou responsables de traitement
				indépendants, selon leurs propres engagements. Vos données ne sont jamais vendues
				ni utilisées à des fins publicitaires. Elles peuvent être communiquées aux
				autorités lorsque la loi l'exige.
			</p>

			<h2>Transferts hors de l'Union européenne</h2>
			<p>
				Certains prestataires, comme Vercel et Resend, sont établis aux États-Unis ou y
				traitent des données. Ces transferts reposent sur des garanties appropriées,
				telles que le Data Privacy Framework UE–États-Unis et/ou les clauses
				contractuelles types de la Commission européenne.
			</p>

			<h2>Durées de conservation</h2>
			<ul>
				<li>
					Messages de contact et e-mails associés : 12 mois après le dernier échange, puis
					suppression.
				</li>
				<li>
					Dossiers clients et données de projet : durée du contrat, puis archivage aussi
					longtemps que nécessaire pour faire valoir des droits en justice.
				</li>
				<li>
					Devis, factures et pièces comptables : 10 ans, conformément à la loi française.
				</li>
				<li>
					Données d'audience et de performance : selon la politique de conservation de
					Vercel, sous forme agrégée ou anonyme.
				</li>
				<li>
					Journaux d'hébergement : la courte durée fixée par Vercel pour la sécurité et
					l'exploitation.
				</li>
			</ul>

			<h2>Vos droits</h2>
			<p>Vous avez le droit de :</p>
			<ul>
				<li>accéder à vos données et en obtenir une copie ;</li>
				<li>faire rectifier les données inexactes ;</li>
				<li>demander l'effacement de vos données, le cas échéant ;</li>
				<li>demander la limitation du traitement ;</li>
				<li>vous opposer aux traitements fondés sur l'intérêt légitime ;</li>
				<li>recevoir vos données dans un format portable, le cas échéant ;</li>
				<li>
					retirer votre consentement à tout moment lorsque le traitement repose sur
					celui-ci ;
				</li>
				<li>donner des directives relatives au sort de vos données après votre décès.</li>
			</ul>
			<p>
				Pour exercer ces droits, écrivez à
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>. Je peux vous demander de
				justifier de votre identité et je réponds dans un délai d'un mois. Si vous estimez
				que vos droits ne sont pas respectés, vous pouvez introduire une réclamation
				auprès de la CNIL (<a href="https://www.cnil.fr" rel="noopener" target="_blank"
					>cnil.fr</a
				>) ou de votre autorité de contrôle locale.
			</p>

			<h2>Données obligatoires et facultatives</h2>
			<p>
				Les champs nom, e-mail, objet et message du formulaire de contact sont
				obligatoires, car je ne peux pas répondre sans eux. Toute autre information que
				vous partagez est facultative.
			</p>

			<h2>Décisions automatisées</h2>
			<p>
				Aucune décision produisant des effets juridiques n'est prise à votre sujet de
				manière automatisée, et aucun profilage n'est réalisé.
			</p>

			<h2>Sécurité</h2>
			<p>
				Le site est servi en HTTPS et l'accès à ma messagerie et à mes outils est protégé
				par authentification. En cas de violation de données personnelles susceptible de
				vous porter préjudice, j'informerai la CNIL et les personnes concernées comme la
				loi l'exige.
			</p>

			<h2>Enfants</h2>
			<p>
				Ce site s'adresse à un public professionnel et général et ne vise pas les enfants
				de moins de 15 ans. Merci de ne pas m'envoyer leurs données personnelles.
			</p>

			<h2>Sites tiers</h2>
			<p>
				Ce site renvoie vers des plateformes externes (par exemple LinkedIn, GitHub et
				Awwwards). Leurs propres politiques de confidentialité s'appliquent dès que vous
				quittez ce site.
			</p>

			<h2>Modifications de cette politique</h2>
			<p>
				Cette politique peut être mise à jour pour tenir compte des évolutions du site, de
				mes outils ou de la loi. La date en haut de page indique la dernière version.
			</p>
		</template>

		<template v-else>
			<p>
				I take your privacy seriously. This policy explains which personal data is
				processed when you visit this website, contact me or work with me, in line with
				the General Data Protection Regulation (GDPR) and the French Data Protection Act.
			</p>

			<h2>Data controller</h2>
			<p>
				The controller is {{ LEGAL.legalName }} (SIREN {{ LEGAL.siren }}). For any
				question or request about your data, write to
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>.
			</p>

			<h2>Data processed, purposes and legal bases</h2>
			<h3>Contact form and email</h3>
			<ul>
				<li>
					Data: name, email address, subject, message, and any information you choose to
					share.
				</li>
				<li>Purposes: answer your request and prepare a possible collaboration.</li>
				<li>
					Legal basis: pre-contractual measures and legitimate interest in answering
					inquiries.
				</li>
				<li>
					This website does not store form submissions. The message is sent by email
					through Resend to my mailbox hosted by Hostinger.
				</li>
			</ul>
			<h3>Testimonials</h3>
			<ul>
				<li>
					Data: name, role (optional), message, drawing, photo (optional), submission date
					and translation of the message.
				</li>
				<li>Purpose: review and publish your testimonial on this website.</li>
				<li>Legal basis: your consent, which you can withdraw at any time by email.</li>
				<li>
					Retention: 3 years at most, or until you ask for removal. Rejected notes are
					deleted.
				</li>
				<li>Each submission is also sent to me by email (name, role, message).</li>
			</ul>
			<h3>Clients and prospects</h3>
			<ul>
				<li>
					Data: identity and contact details, company information (name, SIREN, VAT
					number, billing address), project details, quotes, invoices and payment status.
				</li>
				<li>
					Purposes: quotes, contracts, project delivery, invoicing, accounting and client
					relationship.
				</li>
				<li>
					Legal basis: performance of a contract, and compliance with legal obligations
					(accounting, tax).
				</li>
				<li>Quotes and invoices are prepared and stored with Tiime.</li>
			</ul>
			<h3>Audience and performance measurement</h3>
			<ul>
				<li>
					Vercel Web Analytics counts page views without cookies. Visitors are
					distinguished by a hash built from the request that is valid for one day only,
					so they cannot be tracked across days or sites.
				</li>
				<li>
					Vercel Speed Insights collects anonymous performance data points: route and URL,
					network speed, browser, device type, operating system, country and Web Vitals
					metrics.
				</li>
				<li>
					Purposes: understand how the site is used and improve its performance. Legal
					basis: legitimate interest. This data is not combined with other data, not used
					for advertising, and not sold.
				</li>
			</ul>
			<h3>Hosting and security logs</h3>
			<p>
				To deliver and protect the website, Vercel processes technical data such as IP
				address, browser, requested URL and date. Legal basis: legitimate interest in
				running and securing the website.
			</p>

			<h2>Cookies and similar technologies</h2>
			<p>
				This website uses a technical cookie named <code>i18n_redirected</code> to
				remember your language preference and automatically redirect you to the
				corresponding language on future visits. This cookie is not used for advertising
				or tracking purposes. It is exclusively intended for language personalisation. As
				this cookie is used solely for language preferences, it may qualify for the
				consent exemption under applicable regulations. Therefore, no cookie banner is
				displayed.
			</p>

			<h2>Recipients and processors</h2>
			<p>
				Your data is accessible only to me and to the providers strictly needed to operate
				the website and my business:
			</p>
			<ul>
				<li>Vercel: hosting, Web Analytics, Speed Insights.</li>
				<li>Resend: delivery of contact form emails and testimonial notifications.</li>
				<li>Supabase: database and storage for testimonials and photos.</li>
				<li>Hostinger: domain name and mailbox.</li>
				<li>Tiime: quotes, invoicing and accounting.</li>
			</ul>
			<p>
				These providers act as processors or independent controllers under their own
				commitments. Your data is never sold or used for advertising. It may be disclosed
				to authorities where the law requires.
			</p>

			<h2>Transfers outside the European Union</h2>
			<p>
				Some providers, such as Vercel and Resend, are based in the United States or
				process data there. These transfers rely on appropriate safeguards, such as the
				EU–US Data Privacy Framework and/or the European Commission's Standard Contractual
				Clauses.
			</p>

			<h2>Retention periods</h2>
			<ul>
				<li>
					Contact messages and related emails: 12 months after the last exchange, then
					deleted.
				</li>
				<li>
					Client files and project data: duration of the contract, then archived as long
					as needed to defend legal claims.
				</li>
				<li>
					Quotes, invoices and accounting records: 10 years, as required by French law.
				</li>
				<li>
					Analytics and performance data: according to Vercel's retention policy, in
					aggregated or anonymous form.
				</li>
				<li>Hosting logs: the short period set by Vercel for security and operation.</li>
			</ul>

			<h2>Your rights</h2>
			<p>You have the right to:</p>
			<ul>
				<li>access your data and obtain a copy;</li>
				<li>have inaccurate data rectified;</li>
				<li>request erasure of your data, where applicable;</li>
				<li>request restriction of the processing;</li>
				<li>object to processing based on legitimate interest;</li>
				<li>receive your data in a portable format, where applicable;</li>
				<li>withdraw consent at any time, where processing is based on it;</li>
				<li>give instructions about your data after your death.</li>
			</ul>
			<p>
				To exercise these rights, write to
				<a :href="`mailto:${LEGAL.email}`">{{ LEGAL.email }}</a>. I may ask you to prove
				your identity, and I answer within one month. If you believe your rights are not
				respected, you may lodge a complaint with the French data protection authority,
				the CNIL (<a href="https://www.cnil.fr" rel="noopener" target="_blank">cnil.fr</a
				>), or with your local supervisory authority.
			</p>

			<h2>Mandatory and optional data</h2>
			<p>
				The name, email, subject and message fields of the contact form are required,
				because I cannot reply without them. Anything else you share is optional.
			</p>

			<h2>Automated decisions</h2>
			<p>
				No decision with legal effect is taken about you by automated means, and no
				profiling is carried out.
			</p>

			<h2>Security</h2>
			<p>
				The website is served over HTTPS, and access to my mailbox and tools is protected
				by authentication. In case of a personal data breach likely to harm you, I will
				notify the CNIL and the people concerned as required by law.
			</p>

			<h2>Children</h2>
			<p>
				This website is intended for professional and general audiences and is not
				directed at children under 15. Please do not send me their personal data.
			</p>

			<h2>Third-party websites</h2>
			<p>
				This website links to external platforms (for example LinkedIn, GitHub and
				Awwwards). Their own privacy policies apply once you leave this website.
			</p>

			<h2>Changes to this policy</h2>
			<p>
				This policy may be updated to reflect changes in the website, my tools or the law.
				The date at the top shows the latest version.
			</p>
		</template>

		<!--
			À AJOUTER QUAND LES AVIS SERONT EN LIGNE (voir aussi la version anglaise ci-dessus) :
			- Section "Reviews" / "Avis" : données (nom, rôle, message, dessin, photo), finalité (publier un
			  témoignage), base légale (consentement), durée de conservation, droit de retrait.
			- Ajouter le prestataire de base de données (Supabase) dans "Recipients" et "Transfers".
		-->
	</LegalPage>
</template>
