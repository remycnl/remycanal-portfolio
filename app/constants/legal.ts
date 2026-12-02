import { CONTACT_EMAIL } from "@/constants/contact"

export const LEGAL = {
	name: "Rémy Canal",
	legalName: "Rémy Canal, EI",
	status: "sole proprietor (entrepreneur individuel, EI) operating a micro-enterprise",
	siren: "990 923 500",
	siret: "990 923 500 00013",
	email: CONTACT_EMAIL,
	vat: "VAT not applicable, art. 293 B of the French General Tax Code (CGI)",
	url: "https://www.remycanal.me",
	updated: "13 November 2026",
	updatedIso: "2026-11-13",

	address: "",
	phone: "",

	court: "",

	host: {
		name: "Vercel Inc.",
		address: "440 N Barranca Ave #4133, Covina, CA 91723, USA",
		phone: "+1 559 288 7060",
		url: "https://vercel.com",
	},
	registrar: "Hostinger",
	insurer: "Hiscox, arranged through Orus",
} as const
