import {
	acquireLogoSceneAssets,
	releaseLogoSceneAssets,
} from "@/composables/useLogoSceneAssets"
import { DEFAULT_LOGO_MODEL_URL } from "@/constants/logo"

interface IdleCallbackWindow {
	requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
	cancelIdleCallback?: (handle: number) => void
}

interface LogoScenePreloadOptions {
	keepAlive?: boolean
}

const keepAlivePreloads = new Set<string>()
const consumers = new Map<string, number>()

function scheduleIdlePreload(task: () => void): () => void {
	const idleWindow = window as unknown as IdleCallbackWindow

	if (typeof idleWindow.requestIdleCallback === "function") {
		const handle = idleWindow.requestIdleCallback(task, { timeout: 1500 })
		return () => idleWindow.cancelIdleCallback?.(handle)
	}

	const handle = window.setTimeout(task, 1)
	return () => window.clearTimeout(handle)
}

export function useLogoScenePreload(
	modelUrl: string = DEFAULT_LOGO_MODEL_URL,
	options: LogoScenePreloadOptions = {}
) {
	const isDefault = modelUrl === DEFAULT_LOGO_MODEL_URL
	const keepAlive = options.keepAlive ?? isDefault
	const stateKey = isDefault
		? "logo-scene-preload-ready"
		: `logo-scene-preload-ready:${modelUrl}`
	const isReady = useState(stateKey, () => false)

	if (!import.meta.client) return isReady

	const acquire = (onError: () => void, isCancelled = () => false) =>
		acquireLogoSceneAssets(modelUrl)
			.catch((error) => {
				onError()
				console.error("[useLogoScenePreload] Échec du préchargement.", modelUrl, error)
			})
			.finally(() => {
				if (!isCancelled()) isReady.value = true
			})

	if (keepAlive) {
		if (keepAlivePreloads.has(modelUrl)) return isReady
		keepAlivePreloads.add(modelUrl)

		const start = () => acquire(() => keepAlivePreloads.delete(modelUrl))

		if (isDefault) start()
		else scheduleIdlePreload(start)

		return isReady
	}

	let acquired = false
	let disposed = false

	const cancelIdle = scheduleIdlePreload(() => {
		acquired = true
		acquire(
			() => (acquired = false),
			() => disposed
		)
	})

	if (getCurrentScope()) {
		consumers.set(modelUrl, (consumers.get(modelUrl) ?? 0) + 1)

		onScopeDispose(() => {
			disposed = true
			cancelIdle()
			if (acquired) releaseLogoSceneAssets(modelUrl)

			const remaining = (consumers.get(modelUrl) ?? 1) - 1
			consumers.set(modelUrl, remaining)
			if (!remaining && !keepAlivePreloads.has(modelUrl)) isReady.value = false
		})
	}

	return isReady
}
