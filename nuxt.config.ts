import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

const SITE_URL = "https://www.remycanal.me"

const PRIVATE_PATHS = [
	"/admin",
	"/admin/**",
	"/credits",
	"/legal-notice",
	"/privacy-policy",
	"/terms",
]

const privateRouteRules = Object.fromEntries(
	PRIVATE_PATHS.flatMap((path) => [path, `/fr${path}`]).map((path) => [
		path,
		{ robots: false, sitemap: false } as const,
	])
)

export default defineNuxtConfig({
	compatibilityDate: "2025-07-15",
	devtools: { enabled: true },

	modules: [
		"@nuxtjs/i18n",
		"@nuxtjs/sitemap",
		"@nuxt/content",
		"@nuxtjs/seo",
		"@nuxt/image",
		"@vercel/analytics",
		"@vercel/speed-insights",
		"nuxt-security",
	],

	css: ["@/assets/css/main.css"],

	app: {
		buildAssetsDir: `/_nuxt/${process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? "local"}/`,
	},

	runtimeConfig: {
		appSecret: "",
		supabaseSecretKey: "",
		adminEmail: "",
		deeplApiKey: "",
		resendApiKey: "",
		resendFrom: "",
		contactTo: "",
		public: {
			siteUrl: SITE_URL,
			supabaseUrl: "",
			supabasePublishableKey: "",
		},
	},

	routeRules: privateRouteRules,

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
		$client: {
			build: {
				rolldownOptions: {
					output: {
						minify: {
							compress: { dropConsole: true, dropDebugger: true },
						},
					},
				},
			},
		},
	},

	i18n: {
		baseUrl: SITE_URL,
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

	image: {
		quality: 80,
	},

	site: {
		url: SITE_URL,
		name: "Rémy Canal",
		description:
			"Portfolio of Rémy Canal, a creative developer and designer in Lyon, France. Selected projects, design experiments and writing.",
		defaultLocale: "en",
	},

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

	ogImage: { enabled: false },

	schemaOrg: {
		identity: {
			type: "Person",
			name: "Rémy Canal",
			jobTitle: ["Full-Stack Developer", "UI/UX Designer", "Creative Developer"],
			url: SITE_URL,
			image: `${SITE_URL}/img/pdp-remy.png`,
			sameAs: [
				"https://www.linkedin.com/in/remy-canal",
				"https://github.com/remycnl",
				"https://www.awwwards.com/remy.cnl",
				"https://dribbble.com/remycanal",
				"https://www.behance.net/remycanal",
				"https://www.instagram.com/madebyremycanal",
			],
			award: "Awwwards Young Jury Member",
		},
	},

	security: {
		nonce: true,
		rateLimiter: false,
		removeLoggers: false,
		headers: {
			contentSecurityPolicy: {
				"script-src": [
					"'self'",
					"https:",
					"'unsafe-inline'",
					"'strict-dynamic'",
					"'nonce-{{nonce}}'",
					"'wasm-unsafe-eval'",
				],
				"img-src": ["'self'", "data:", "blob:", "https://*.supabase.co"],
				"worker-src": ["'self'", "blob:"],
				"script-src-attr": [
					"'unsafe-hashes'",
					"'sha256-bwK6T5wZVTANitXbrTsel7kl/PyCjCd/Dq5Qoz3imjM='",
				],
			},
			strictTransportSecurity: { maxAge: 63072000, includeSubdomains: true },
			xFrameOptions: "SAMEORIGIN",
			crossOriginOpenerPolicy: "same-origin",
			crossOriginEmbedderPolicy: false,
			permissionsPolicy: { fullscreen: ["self"] },
		},
	},
})
