// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },
	css: ["@/assets/css/main.css"],

	site: {
		url: "https://www.remycanal.me",
		name: "Rémy Canal",
		description:
			"Portfolio of Rémy Canal, a creative developer and designer in Lyon, France. Selected projects, design experiments and writing.",
		defaultLocale: "en",
	},

	sitemap: {},

	robots: {
		sitemap: "/sitemap.xml",
		robotsDisabledValue: "noindex, follow",
		disallow: ["/clients/", "/logos/", "/models/", "/resume/", "/sprites/", "/stickers/"],
	},

	routeRules: {
		"/credits": { robots: false, sitemap: false },
		"/legal-notice": { robots: false, sitemap: false },
		"/privacy-policy": { robots: false, sitemap: false },
		"/terms": { robots: false, sitemap: false },
	},

	schemaOrg: {
		identity: {
			type: "Person",
			name: "Rémy Canal",
			jobTitle: ["Full-Stack Developer", "UI/UX Designer", "Creative Developer"],
			url: "https://www.remycanal.me",
			image: "https://www.remycanal.me/img/pdp-remy.png",
			sameAs: [
				"https://www.linkedin.com/in/remy-canal",
				"https://github.com/remycnl",
				"https://www.awwwards.com/remy.cnl",
			],
			award: "Awwwards Young Jury Member",
		},
	},

	nitro: {
		publicAssets: [
			{
				baseURL: "/models",
				dir: fileURLToPath(new URL("./public/models", import.meta.url)),
				maxAge: 60 * 60 * 24 * 365,
			},
		],
	},

	vite: {
		plugins: [tailwindcss()],
		optimizeDeps: {
			include: [
				"gsap",
				"gsap/Draggable",
				"gsap/InertiaPlugin",
				"gsap/ScrollTrigger",
				"gsap/SplitText",
				"lenis",
				"qrcode",
				"three",
				"three/examples/jsm/environments/RoomEnvironment.js",
				"three/examples/jsm/libs/meshopt_decoder.module.js",
				"three/examples/jsm/loaders/GLTFLoader.js",
			],
		},
	},

	runtimeConfig: {
		resendApiKey: "", // rempli par NUXT_RESEND_API_KEY
		contactTo: "", // rempli par NUXT_CONTACT_TO
	},

	modules: [
		"@nuxtjs/sitemap",
		"@nuxt/content",
		"@nuxtjs/seo",
		"@nuxt/image",
		"@vercel/analytics",
		"@vercel/speed-insights",
	],
})
