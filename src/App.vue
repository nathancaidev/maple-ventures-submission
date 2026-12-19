<script setup lang="ts">
import { computed, nextTick, ref, toRaw, watch } from 'vue'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Copy,
  FileText,
  Mail,
  MessageCircleQuestion,
  Pencil,
  Plus,
  Users,
  X,
} from 'lucide-vue-next'
import { categories, initialMeeting, type Category, type Note } from './meeting'
import '@fontsource-variable/inter'
import './style.css'

const key = 'maple:meetings:v2'
const storageError = ref(false)
const tracker = ref({ active: 0, meetings: [structuredClone(initialMeeting)] })
const meeting = computed(() => tracker.value.meetings[tracker.value.active]!)
try {
  const saved = localStorage.getItem(key)
  if (saved) {
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed.meetings) || !parsed.meetings[parsed.active])
      throw new Error('Invalid meeting data')
    tracker.value = parsed
  } else {
    const previous = localStorage.getItem('maple:lakeshore-pilot:v1')
    if (previous) Object.assign(meeting.value, JSON.parse(previous))
  }
} catch {
  storageError.value = true
}
watch(
  tracker,
  (value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      storageError.value = false
    } catch {
      storageError.value = true
    }
  },
  { deep: true },
)

const dialog = ref<HTMLDialogElement>()
const mode = ref<
  | 'Add note'
  | 'Add action'
  | 'Edit meeting'
  | 'New meeting'
  | 'Duplicate meeting'
  | 'Questions for Nelson'
>('Add note')
const meetingForm = computed(() => mode.value.endsWith(' meeting'))
const raw = ref('')
const cc = ref('')
const questionList = ref('')
const selected = ref<Note>()
const title = ref('')
const details = ref('')
const day = ref('')
const attendees = ref('')
const blocker = ref(false)
const category = ref<Category>('Email')
const available = computed(() =>
  categories.filter((type) => !selected.value?.actions.some((a) => a.type === type)),
)
const rows = computed(() => {
  const { notes, standalone } = meeting.value
  const groups = notes.map((note, index) => ({
    key: notes.length - index,
    note,
    actions: note.actions,
  }))
  return standalone.length
    ? [{ key: 'standalone', note: undefined, actions: standalone }, ...groups]
    : groups
})
const actionCount = computed(() => rows.value.reduce((count, row) => count + row.actions.length, 0))

async function open(view: typeof mode.value, note?: Note) {
  mode.value = view
  selected.value = note
  category.value = available.value[0] ?? 'Email'
  details.value = ''
  blocker.value = false
  const source = view === 'Edit meeting' || view === 'Duplicate meeting' ? meeting.value : undefined
  title.value =
    view === 'Duplicate meeting' ? `${meeting.value.title} (copy)` : (source?.title ?? '')
  day.value = source?.day ?? ''
  attendees.value = source?.attendees ?? ''
  raw.value = source?.raw ?? ''
  cc.value = source?.cc ?? ''
  questionList.value = source?.questions.join('\n') ?? ''
  await nextTick()
  dialog.value?.showModal()
}

function save() {
  if (mode.value === 'Add note') {
    meeting.value.notes.unshift({
      title: title.value,
      details: details.value,
      blocker: blocker.value,
      actions: [],
    })
  } else if (mode.value === 'Add action' && available.value.includes(category.value)) {
    const action = { type: category.value, text: details.value }
    if (selected.value) selected.value.actions.push(action)
    else meeting.value.standalone.unshift(action)
  } else if (meetingForm.value) {
    const fields = {
      title: title.value,
      attendees: attendees.value,
      day: day.value,
      raw: raw.value,
      cc: cc.value,
      questions: questionList.value
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean),
    }
    if (mode.value === 'Edit meeting') {
      Object.assign(meeting.value, fields)
    } else {
      const base =
        mode.value === 'Duplicate meeting'
          ? structuredClone(toRaw(meeting.value))
          : { notes: [], standalone: [] }
      tracker.value.meetings.push({ ...base, ...fields })
      tracker.value.active = tracker.value.meetings.length - 1
    }
  }
  dialog.value?.close()
}
</script>

<template>
  <header>
    <nav class="wrap">
      <div class="brand"><img src="/maple.svg" alt="" />maple</div>
      <span class="subtitle">Meeting tracker</span>
      <button
        v-if="meeting.questions.length"
        class="questions"
        @click="open('Questions for Nelson')"
      >
        <MessageCircleQuestion /> Questions for Nelson
        <span class="count">{{ meeting.questions.length }}</span>
      </button>
      <span class="avatar" aria-label="Nelson">N</span>
    </nav>
  </header>
  <main class="wrap">
    <p v-if="storageError" role="alert">
      Browser storage unavailable. Changes may be lost on reload.
    </p>
    <div class="meetings">
      <select class="outline" v-model="tracker.active" aria-label="Switch meeting">
        <option v-for="(item, index) in tracker.meetings" :key="index" :value="index">
          {{ item.title }} · {{ item.day }}
        </option>
      </select>
      <button class="outline" @click="open('Duplicate meeting')"><Copy /> Duplicate meeting</button>
      <button class="primary" @click="open('New meeting')"><Plus /> New meeting</button>
    </div>
    <div class="heading meeting-title">
      <h1>{{ meeting.title }}</h1>
      <button class="outline" @click="open('Edit meeting')"><Pencil /> Edit meeting</button>
    </div>
    <div class="meta">
      <span><CalendarDays />{{ meeting.day }}</span><span><Users />{{ meeting.attendees }}</span>
    </div>

    <details class="panel source" :key="tracker.active" open>
      <summary><FileText /> Original call notes <ChevronDown /></summary>
      <p>{{ meeting.raw || 'Use Edit meeting to add call notes.' }}</p>
    </details>

    <div class="heading tracker">
      <h2>Notes &amp; actions</h2>
      <div class="choices">
        <button class="primary" @click="open('Add note')"><Plus /> Add note</button>
        <button class="outline" @click="open('Add action')"><Plus /> Add action</button>
      </div>
    </div>
    <aside v-if="meeting.cc">
      <Mail /><span><strong>CC {{ meeting.cc }}</strong> on all client emails.</span>
    </aside>
    <section class="cards" aria-label="Notes and actions">
      <div class="row labels">
        <div>Notes <span class="count">{{ meeting.notes.length }}</span></div>
        <div>Actions <span class="count">{{ actionCount }}</span></div>
      </div>
      <article class="row" v-for="{ key: rowKey, note, actions } in rows" :key="rowKey">
        <div v-if="note" class="panel note">
          <h3>{{ note.title }} <span v-if="note.blocker" class="blocker">Blocker</span></h3>
          <p v-if="note.details">{{ note.details }}</p>
          <button
            v-if="actions.length < categories.length"
            class="add"
            @click="open('Add action', note)"
          >
            <Plus /> Add action
          </button>
        </div>
        <div
          v-if="actions.length"
          class="actions"
          role="group"
          :aria-label="note ? `Actions for ${note.title}` : 'Standalone actions'"
        >
          <label
            class="panel"
            v-for="(action, index) in actions"
            :key="note ? action.type : actions.length - index"
            :class="{ done: action.done }"
          >
            <input type="checkbox" v-model="action.done" />
            <span class="tag" :class="action.type">
              <Mail v-if="action.type === 'Email'" /><Bell v-else-if="action.type === 'Reminder'" />
              <svg v-else viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path
                  d="M6 1h9v9c-2 0-3-1-3-3V4H9C7 4 6 3 6 1ZM2.8 5h8.1v8c-2 0-3-1-3-3V8h-2c-2 0-3-1-3.1-3ZM0 9h6.8v6.8c-2 0-3-1-3-3V12H3c-2 0-3-1-3-3Z"
                />
              </svg>
              {{ action.type }}
            </span>
            <span>{{ action.text }}</span>
          </label>
        </div>
      </article>
    </section>
  </main>

  <dialog ref="dialog" aria-labelledby="modal-title">
    <div class="heading">
      <h2 id="modal-title">{{ mode }}</h2>
      <button aria-label="Close" @click="dialog?.close()"><X /></button>
    </div>
    <ol v-if="mode === 'Questions for Nelson'">
      <li v-for="(question, index) in meeting.questions" :key="index">{{ question }}</li>
    </ol>
    <form v-else @submit.prevent="save">
      <label v-if="mode !== 'Add action'"
        >Title<input autofocus required v-model.trim="title"
      /></label>
      <template v-if="meetingForm">
        <small v-if="mode === 'Duplicate meeting'"
          >Includes all notes, actions and their completion status.</small
        >
        <label>Day or date<input required v-model.trim="day" /></label>
        <label>Participants<input required v-model.trim="attendees" /></label>
        <label>Original call notes (optional)<textarea v-model="raw"></textarea></label>
        <label>CC on emails (optional)<input v-model.trim="cc" /></label>
        <label
          >Questions for Nelson (optional)<textarea
            placeholder="One question per line"
            v-model="questionList"
          ></textarea>
        </label>
      </template>
      <template v-else-if="mode === 'Add note'">
        <label>Details (optional)<textarea v-model.trim="details"></textarea></label>
        <label class="check"><input type="checkbox" v-model="blocker" /> Mark as blocker</label>
      </template>
      <template v-else>
        <strong>{{ selected?.title ?? 'Standalone action' }}</strong>
        <div class="choices">
          <button
            v-for="type in categories"
            :key="type"
            type="button"
            class="outline"
            :aria-pressed="category === type"
            :disabled="!available.includes(type)"
            @click="category = type"
          >
            {{ type }}
          </button>
        </div>
        <small
          >{{ selected ? 'One of each type per note.' : 'This action won’t be linked to a note.' }}
          Actions are tracked locally only.</small
        >
        <label
          >Action description<textarea autofocus required v-model.trim="details"></textarea>
        </label>
        <aside v-if="category === 'Email' && meeting.cc">
          <Mail /> CC {{ meeting.cc }} on this email.
        </aside>
      </template>
      <footer>
        <button type="button" class="outline" @click="dialog?.close()">Cancel</button>
        <button
          class="primary"
          :disabled="
            mode === 'Add action' ? !details : !title || (meetingForm && (!day || !attendees))
          "
        >
          {{
            mode === 'Edit meeting'
              ? 'Save changes'
              : mode === 'New meeting'
                ? 'Create meeting'
                : mode
          }}
        </button>
      </footer>
    </form>
  </dialog>
</template>
