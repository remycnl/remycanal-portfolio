<script setup lang="ts">
import DrawingPad from './DrawingPad.vue'
import UiAnimatedButton from '~/components/ui/AnimatedButton.vue'
import type { Drawing } from '~/utils/drawing'

const props = defineProps<{ titleId?: string }>()
const emit = defineEmits<{ close: [] }>()

const MAX_AVATAR_SIZE = 15 * 1024 * 1024
const LABEL_CLASS =
  'font-vg5000 text-sm text-white/55 transition-colors duration-200 group-focus-within:text-lime motion-reduce:transition-none'
const FIELD_CLASS = [
  'font-lineal-regular block w-full rounded-xl border border-white/12 bg-black/45 px-4 text-base text-white caret-lime',
  'selection:bg-lime selection:text-black placeholder:font-lineal-light placeholder:text-white/30',
  'transition-[border-color,background-color,box-shadow] duration-200',
  'hover:border-white/25 focus:border-lime focus:bg-black/70 focus:outline-none focus:ring-2 focus:ring-lime/20',
  'disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none',
].join(' ')
const INPUT_CLASS = `${FIELD_CLASS} h-12 sm:h-14`
const TEXTAREA_CLASS = [
  FIELD_CLASS,
  'field-sizing-content max-h-60 min-h-32 resize-y py-4 leading-snug',
  'scrollbar-thin [scrollbar-color:var(--scrollbar-thumb)_transparent]',
].join(' ')

const name = ref('')
const role = ref('')
const message = ref('')
const strokes = ref<Drawing>([])
const showPad = ref(false)
const avatar = ref<string | null>(null)
const website = ref('')
const status = ref<'idle' | 'sending' | 'done'>('idle')
const errorMessage = ref('')

const avatarPreview = computed(() => (avatar.value ? `data:image/jpeg;base64,${avatar.value}` : null))
const canSubmit = computed(
  () =>
    status.value !== 'sending' &&
    name.value.trim().length > 0 &&
    (message.value.trim().length > 0 || strokes.value.length > 0),
)

function removeDrawing() {
  strokes.value = []
  showPad.value = false
}

async function onAvatarChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  errorMessage.value = ''
  if (!file.type.startsWith('image/') || file.size > MAX_AVATAR_SIZE) {
    errorMessage.value = 'Choose an image smaller than 15 MB.'
    return
  }

  try {
    avatar.value = await resizeAvatar(file)
  } catch {
    errorMessage.value = 'This image could not be read. Try a JPG or PNG.'
  }
}

async function submit() {
  if (!canSubmit.value) return

  status.value = 'sending'
  errorMessage.value = ''
  try {
    await $fetch('/api/testimonials', {
      method: 'POST',
      body: {
        name: name.value.trim(),
        role: role.value.trim() || undefined,
        message: message.value.trim() || undefined,
        drawing: strokes.value.length ? strokes.value : undefined,
        avatar: avatar.value ?? undefined,
        website: website.value,
      },
    })
    status.value = 'done'
  } catch {
    status.value = 'idle'
    errorMessage.value = 'Your note could not be sent. Please try again in a moment.'
  }
}
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col" :aria-labelledby="props.titleId">
    <header class="flex items-center justify-between gap-6 border-b border-white/10 px-6 py-6 sm:px-10 sm:py-8">
      <h2
        :id="props.titleId"
        class="font-lineal-black text-[clamp(2rem,6vw,3.25rem)] leading-[0.85] font-normal tracking-[-0.035em] uppercase"
      >
        {{ status === 'done' ? 'Thank you' : 'Leave a note' }}
      </h2>
      <button
        class="grid size-10 shrink-0 place-items-center text-white/60 transition-colors duration-200 hover:text-lime focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime motion-reduce:transition-none"
        type="button"
        aria-label="Close"
        @click="emit('close')"
      >
        <svg class="size-6 text-white" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="3" cy="3" r="1.7" fill="currentColor" />
          <circle cx="15" cy="3" r="1.7" fill="currentColor" />
          <circle cx="9" cy="9" r="1.7" fill="currentColor" />
          <circle cx="3" cy="15" r="1.7" fill="currentColor" />
          <circle cx="15" cy="15" r="1.7" fill="currentColor" />
        </svg>
      </button>
    </header>

    <!-- Merci -->
    <div v-if="status === 'done'" class="space-y-8 px-6 pt-8 pb-10 sm:px-10">
      <p class="max-w-[34ch] text-lg leading-relaxed text-balance text-white/70">
        It will appear on the page once I’ve had a look.
      </p>
      <UiAnimatedButton
        label="Back to the page"
        pill="white"
        bubble="white"
        text="black"
        icon="black"
        :nuxtlink="false"
        @click="emit('close')"
      />
    </div>

    <!-- Formulaire : le corps scrolle, le footer reste visible -->
    <form
      v-else
      class="flex min-h-0 flex-1 flex-col"
      :aria-busy="status === 'sending'"
      @submit.prevent="submit"
    >
      <div
        class="no-scrollbar min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 pt-7 pb-8 sm:space-y-8 sm:px-10 sm:pt-8"
        data-lenis-prevent
        :inert="status === 'sending' || undefined"
      >
        <!-- Photo + nom -->
        <div class="grid grid-cols-[3.5rem_minmax(0,1fr)] items-end gap-x-5 gap-y-6">
          <div class="group relative -mb-1 shrink-0 self-end sm:mb-0">
            <label
              class="group grid size-14 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-white/25 bg-black/45 outline-offset-4 transition-[border-color,background-color,color] duration-200 hover:border-lime/70 hover:bg-lime/5 hover:text-lime has-focus-visible:outline-2 has-focus-visible:outline-lime motion-reduce:transition-none"
            >
              <img
                v-if="avatarPreview"
                class="size-full rounded-full object-cover"
                :src="avatarPreview"
                alt="Profile photo preview"
              />
              <span
                v-else
                class="grid size-full place-items-center text-white/60"
                aria-hidden="true"
              >
                <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span class="sr-only">{{ avatar ? 'Change profile photo' : 'Add a profile photo (optional)' }}</span>
              <input
                class="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                :disabled="status === 'sending'"
                @change="onAvatarChange"
              />
            </label>
            <button
              v-if="avatar"
              class="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-lime text-black opacity-100 transition-[opacity,transform] duration-150 hover:scale-110 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime motion-reduce:transition-none"
              type="button"
              aria-label="Remove photo"
              :disabled="status === 'sending'"
              @click="avatar = null"
            >
              <svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <label class="group flex min-w-0 flex-col gap-2">
            <span :class="LABEL_CLASS">Your name</span>
            <input
              v-model="name"
              :class="INPUT_CLASS"
              type="text"
              name="name"
              maxlength="50"
              autocomplete="name"
              placeholder="What should I call you?"
              :disabled="status === 'sending'"
              required
              autofocus
            />
          </label>

          <label class="group col-span-full flex flex-col gap-2">
            <span :class="LABEL_CLASS">
              Your role <span class="text-white/35">— optional</span>
            </span>
            <input
              v-model="role"
              :class="INPUT_CLASS"
              type="text"
              name="role"
              maxlength="80"
              autocomplete="organization-title"
              placeholder="What do you do?"
              :disabled="status === 'sending'"
            />
          </label>
        </div>

        <!-- Message -->
        <label class="group flex flex-col gap-2">
          <span :class="[LABEL_CLASS, 'flex items-baseline justify-between gap-4']">
            <span>Your message</span>
            <span class="text-xs text-white/40 tabular-nums">{{ message.length }} / 500</span>
          </span>
          <textarea
            v-model="message"
            :class="TEXTAREA_CLASS"
            name="message"
            rows="3"
            maxlength="500"
            placeholder="Got something nice to say?"
            :disabled="status === 'sending'"
          />
        </label>

        <!-- Dessin (optionnel, replié par défaut) -->
        <div>
          <button
            v-if="!showPad"
            class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/3 px-4 py-2.5 text-sm text-white/75 transition-[border-color,background-color,color] duration-200 hover:border-lime/60 hover:bg-lime/5 hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:cursor-wait disabled:opacity-50 motion-reduce:transition-none"
            type="button"
            :disabled="status === 'sending'"
            @click="showPad = true"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m4 20 1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1Z" />
            </svg>
            Add a drawing
          </button>
          <div v-else class="space-y-3">
            <div class="flex items-baseline justify-between gap-4 text-sm text-white/50">
              <span>Your drawing</span>
              <button
                class="text-xs text-white/50 underline underline-offset-4 transition-colors hover:text-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime disabled:opacity-50 motion-reduce:transition-none"
                type="button"
                :disabled="status === 'sending'"
                @click="removeDrawing"
              >
                Remove
              </button>
            </div>
            <DrawingPad v-model="strokes" />
          </div>
        </div>

        <!-- Honeypot -->
        <div class="absolute left-[-9999px]" aria-hidden="true" inert>
          <label>Website <input v-model="website" type="text" tabindex="-1" autocomplete="off" /></label>
        </div>

        <p v-if="errorMessage" class="text-sm text-red-300" role="alert">
          {{ errorMessage }}
        </p>
      </div>

      <footer class="flex items-center justify-between gap-4 border-t border-white/10 bg-black/20 px-6 py-5 sm:px-10">
        <p class="max-w-[24ch] text-xs leading-relaxed text-white/45">
          Nothing goes live before I approve it.
        </p>
        <UiAnimatedButton
          type="submit"
          :label="status === 'sending' ? 'Sending…' : 'Send for review'"
          pill="white"
          bubble="white"
          text="black"
          icon="black"
          :nuxtlink="false"
          :disabled="!canSubmit"
          :aria-disabled="!canSubmit"
          class="aria-disabled:cursor-wait aria-disabled:opacity-60"
        />
      </footer>
    </form>
  </section>
</template>