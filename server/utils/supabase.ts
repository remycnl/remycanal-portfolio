import { createClient } from "@supabase/supabase-js"

const serverAuthOptions = {
	autoRefreshToken: false,
	detectSessionInUrl: false,
	persistSession: false,
} as const

function createSupabaseClient(key: string | undefined) {
	const config = useRuntimeConfig()
	const url = config.public.supabaseUrl

	if (!url || !key) {
		throw createError({
			statusCode: 503,
			statusMessage: "Supabase server configuration is incomplete",
		})
	}

	return createClient(url, key, { auth: serverAuthOptions })
}

export const useSupabaseAdmin = () =>
	createSupabaseClient(useRuntimeConfig().supabaseSecretKey)

export const useSupabasePublic = () =>
	createSupabaseClient(useRuntimeConfig().public.supabasePublishableKey)
