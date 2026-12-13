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

	ogImage: { enabled: false },

	sitemap: {
		xsl: true,
	},

	robots: {
		sitemap: "/sitemap_index.xml",
		robotsDisabledValue: "noindex, follow",
		disallow: [
			"/admin",
			"/clients/",
			"/logos/",
			"/models/",
			"/resume/",
			"/sprites/",
			"/stickers/",
		],
	},

	routeRules: {
		"/admin": { robots: false, sitemap: false },
		"/admin/**": { robots: false, sitemap: false },
		"/credits": { robots: false, sitemap: false },
		"/legal-notice": { robots: false, sitemap: false },
		"/privacy-policy": { robots: false, sitemap: false },
		"/terms": { robots: false, sitemap: false },
	},

	i18n: {
		baseUrl: "https://www.remycanal.me",
		strategy: "prefix_except_default",
		defaultLocale: "en",
		locales: [
			{ code: "en", language: "en-US", name: "English", file: "en.json" },
			{ code: "fr", language: "fr-FR", name: "Français", file: "fr.json" },
		],
		detectBrowserLanguage: {
			useCookie: true,
			cookieKey: "i18n_redirected",
			redirectOn: "root",
			fallbackLocale: "en",
		},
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
		appSecret: process.env.NUXT_APP_SECRET,
		supabaseSecretKey: process.env.NUXT_SUPABASE_SECRET_KEY,
		adminEmail: process.env.NUXT_ADMIN_EMAIL,
		deeplApiKey: "",
		resendApiKey: process.env.NUXT_RESEND_API_KEY,
		resendFrom: process.env.NUXT_RESEND_FROM,
		contactTo: process.env.NUXT_CONTACT_TO,

		public: {
			siteUrl: process.env.NUXT_PUBLIC_SITE_URL || "https://www.remycanal.me",
			supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
			supabasePublishableKey: process.env.NUXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
		},
	},

	modules: [
		"@nuxtjs/i18n",
		"@nuxtjs/sitemap",
		"@nuxt/content",
		"@nuxtjs/seo",
		"@nuxt/image",
		"@vercel/analytics",
		"@vercel/speed-insights",
	],
})
