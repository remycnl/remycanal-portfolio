<script setup lang="ts">
import type { Drawing } from '~/utils/drawing'

const emit = defineEmits<{ close: []; done: [] }>()

const MAX_AVATAR_SIZE = 15 * 1024 * 1024
const MESSAGE_MAX = 500
const COUNTER_THRESHOLD = MESSAGE_MAX * 0.8

const LABEL_TEXT_CLASS = [
  'font-vg5000 pl-5 text-sm text-black/70',
  'transition-colors duration-200 group-focus-within:text-black motion-reduce:transition-none',
].join(' ')
const LABEL_CLASS = `${LABEL_TEXT_CLASS} mb-2.5`

const FIELD_CLASS = [
  'font-lineal-regular block w-full bg-black text-lg text-white caret-lime',
  'selection:bg-lime selection:text-black',
  'placeholder:font-lineal-light placeholder:text-white/50',
  'outline-[3px] outline-offset-0 outline-transparent',
  'transition-[outline-color] duration-200',
  'focus-visible:outline-white',
  '[&:-webkit-autofill]:[transition:background-color_9999s_ease-out_0s]',
  '[&:-webkit-autofill]:[-webkit-text-fill-color:var(--color-white)]',
  'disabled:cursor-wait disabled:opacity-60',
  'motion-reduce:transition-none',
].join(' ')

const INPUT_CLASS = `${FIELD_CLASS} h-14 rounded-xl px-5`

const TEXTAREA_CLASS = [
  FIELD_CLASS,
  'min-h-32 flex-1 resize-none rounded-xl px-5 py-4',
  '[scrollbar-color:var(--color-lime)_transparent] [scrollbar-width:thin]',
].join(' ')

const name = ref('')
const role = ref('')
const message = ref('')
const strokes = ref<Drawing>([])
const avatar = ref<string | null>(null)
const website = ref('')
const status = ref<'idle' | 'sending' | 'done'>('idle')
const errorMessage = ref('')

const isSending = computed(() => status.value === 'sending')
const avatarPreview = computed(() => (avatar.value ? `data:image/jpeg;base64,${avatar.value}` : null))
const canSubmit = computed(
  () =>
    !isSending.value &&
    name.value.trim().length > 0 &&
    (message.value.trim().length > 0 || strokes.value.length > 0),
)

watch([name, role, message, avatar, () => strokes.value.length], () => {
  errorMessage.value = ''
})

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
    emit('done')
  } catch {
    status.value = 'idle'
    errorMessage.value = 'Your note could not be sent. Please try again in a moment.'
  }
}
</script>

<template>
  <Transition name="swap" mode="out-in">
    <div
      v-if="status === 'done'"
      key="done"
      class="flex flex-1 flex-col items-start justify-center gap-8 py-8"
    >
      <p
        class="font-lineal max-w-[18ch] text-[clamp(1.75rem,4.5vw,4rem)] leading-[1.05] text-balance text-black"
        role="status"
      >
        It will appear on the page once I've had a look.
      </p>
      <UiAnimatedButton
        label="Back to the page"
        pill="black"
        bubble="black"
        text="white"
        icon="white"
        :nuxtlink="false"
        @click="emit('close')"
      />
    </div>

    <form
      v-else
      key="form"
      class="flex min-h-0 flex-1 flex-col gap-6 lg:gap-8"
      :aria-busy="isSending"
      @submit.prevent="submit"
    >
      <div
        class="grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-8"
        :inert="isSending || undefined"
      >
        <div class="flex min-h-0 min-w-0 flex-col gap-5">
          <div class="grid shrink-0 gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" data-pop>
            <!-- Photo + nom -->
            <div class="flex items-end gap-3">
              <!-- Avatar -->
              <div class="group relative shrink-0">
                <label
                  class="relative grid size-14 cursor-pointer place-items-center overflow-hidden rounded-full border-[3px] bg-black text-lime outline-[3px] outline-offset-0 outline-transparent transition-[outline-color,background-color] duration-200 has-focus-visible:outline-white motion-reduce:transition-none"
                  :class="avatarPreview ? 'border-black' : 'border-transparent hover:bg-black-light'"
                >
                  <img
                    v-if="avatarPreview"
                    class="size-full object-cover"
                    :src="avatarPreview"
                    alt="Profile photo preview"
                  />
                  <svg
                    v-else
                    class="size-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.7a1 1 0 0 0 .8-.4l.8-1.2A1 1 0 0 1 9.6 5h4.8a1 1 0 0 1 .8.4l.8 1.2a1 1 0 0 0 .8.4h1.7A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
                    />
                    <circle cx="12" cy="13" r="3.25" />
                  </svg>
                  <span class="sr-only">{{
                    avatar ? 'Change profile photo' : 'Add a profile photo (optional)'
                  }}</span>
                  <input
                    class="sr-only"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    :disabled="isSending"
                    @change="onAvatarChange"
                  />
                </label>

                <button
                  v-if="avatar"
                  class="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-white text-black shadow-sm transition-[opacity,transform] duration-150 after:absolute after:-inset-2 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100 motion-reduce:transition-none"
                  type="button"
                  aria-label="Remove photo"
                  :disabled="isSending"
                  @click="avatar = null"
                >
                  <svg
                    class="size-3"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    aria-hidden="true"
                  >
                    <path d="m6 6 12 12M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <label class="group flex min-w-0 flex-1 flex-col">
                <span :class="LABEL_CLASS">Your name</span>
                <input
                  v-model="name"
                  :class="INPUT_CLASS"
                  type="text"
                  name="name"
                  maxlength="50"
                  autocomplete="name"
                  autocapitalize="words"
                  enterkeyhint="next"
                  placeholder="What should I call you?"
                  :disabled="isSending"
                  required
                />
              </label>
            </div>

            <!-- Rôle -->
            <label class="group flex flex-col">
              <span :class="LABEL_CLASS">
                Your role <span class="text-black/40">— optional</span>
              </span>
              <input
                v-model="role"
                :class="INPUT_CLASS"
                type="text"
                name="role"
                maxlength="80"
                autocomplete="organization-title"
                autocapitalize="sentences"
                enterkeyhint="next"
                placeholder="What do you do?"
                :disabled="isSending"
              />
            </label>
          </div>

          <!-- Message -->
          <label class="group flex min-h-0 flex-1 flex-col" data-pop>
            <span class="mb-2.5 flex shrink-0 items-baseline justify-between gap-4 pr-5">
              <span :class="LABEL_TEXT_CLASS">Your message</span>
              <span
                v-if="message.length >= COUNTER_THRESHOLD"
                class="font-vg5000 text-xs text-black/70 tabular-nums"
              >
                {{ message.length }} / {{ MESSAGE_MAX }}
              </span>
            </span>
            <textarea
              v-model="message"
              :class="TEXTAREA_CLASS"
              name="message"
              autocapitalize="sentences"
              :maxlength="MESSAGE_MAX"
              placeholder="Got something nice to say?"
              :disabled="isSending"
            />
          </label>
        </div>

        <!-- le pad de dessin -->
        <div class="flex min-h-0 min-w-0 flex-col" data-pop>
          <span :class="`${LABEL_TEXT_CLASS} mb-2.5 shrink-0`">
            Your drawing <span class="text-black/40">— optional</span>
          </span>

          <AboutTestimonialsDrawingPad v-model="strokes" class="flex-1 lg:min-h-64" />
        </div>
      </div>

      <!-- Honeypot -->
      <div class="sr-only" aria-hidden="true" inert>
        <label>Website <input v-model="website" type="text" tabindex="-1" autocomplete="off" /></label>
      </div>

      <Transition
        enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
        enter-from-class="scale-95 opacity-0"
        leave-active-class="transition duration-200 motion-reduce:transition-none"
        leave-to-class="scale-95 opacity-0"
      >
        <p
          v-if="errorMessage"
          role="alert"
          class="font-vg5000 box-fit w-fit shrink-0 origin-left rounded-sm bg-black text-xs text-white"
        >
          {{ errorMessage }}
        </p>
      </Transition>

      <div
        class="sticky bottom-0 z-10 flex shrink-0 items-center justify-between gap-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:border-t before:border-black/15 before:bg-lime md:static md:p-0 md:before:hidden"
        data-pop
      >
        <p class="font-vg5000 min-w-0 flex-1 text-xs leading-snug text-black/70">
          Words, a drawing or both. Nothing goes live before I approve it.
        </p>
        <UiAnimatedButton
          type="submit"
          :label="isSending ? 'Sending…' : 'Send for review'"
          pill="black"
          bubble="black"
          text="white"
          icon="white"
          :nuxtlink="false"
          :disabled="!canSubmit"
          :aria-disabled="!canSubmit"
          class="shrink-0 aria-disabled:opacity-60"
          :class="isSending ? 'aria-disabled:cursor-wait' : 'aria-disabled:cursor-not-allowed'"
        />
      </div>
    </form>
  </Transition>
</template>

<style scoped>
.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .swap-enter-active,
  .swap-leave-active {
    transition: none;
  }
}
</style>