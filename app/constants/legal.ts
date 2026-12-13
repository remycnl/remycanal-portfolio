import { CONTACT_EMAIL } from "@/constants/contact"

export const LEGAL = {
	name: "Rémy Canal",
	legalName: "Rémy Canal, EI",
	siren: "990 923 500",
	siret: "990 923 500 00013",
	email: CONTACT_EMAIL,
	url: "https://www.remycanal.me",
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
	insurer: "Hiscox",
	broker: "Orus",
} as const
