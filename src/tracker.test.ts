// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vite-plus/test'
import { createApp, nextTick } from 'vue'
import App from './App.vue'

beforeEach(() => localStorage.clear())

it('adds standalone actions of the same type without creating notes or losing older data', async () => {
  localStorage.setItem(
    'maple:lakeshore-pilot:v1',
    JSON.stringify({ notes: [{ title: 'Existing note', actions: [] }] }),
  )
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp(App)
  app.mount(root)
  for (const text of ['Email Dana', 'Email Raj']) {
    await click('.tracker .outline')
    await fill('form textarea', text)
    await click('footer .primary')
  }
  await click('article input')
  app.unmount()
  const restored = createApp(App)
  restored.mount(root)
  expect(root.querySelector('article:first-of-type .note')).toBeNull()
  expect(root.querySelectorAll('article:first-of-type .actions .panel')).toHaveLength(2)
  expect(root.querySelector('article:last-child .actions')).toBeNull()
  expect(root.querySelector('article .done')?.textContent).toContain('Email Raj')
  expect(root.querySelector('article')?.textContent).toContain('Email Dana')
  expect(root.querySelector('article:last-child h3')?.textContent).toContain('Existing note')
  expect(Array.from(root.querySelectorAll('.labels .count'), (el) => el.textContent)).toEqual([
    '1',
    '2',
  ])
  restored.unmount()
  root.remove()
})

async function click(selector: string) {
  document.querySelector<HTMLElement>(selector)!.click()
  await nextTick()
}

async function fill(selector: string, value: string) {
  const field = document.querySelector<HTMLInputElement>(selector)!
  field.value = value
  field.dispatchEvent(new Event('input'))
  await nextTick()
}

it('tracks one action per category and restores the note and completion state', async () => {
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp(App)
  app.mount(root)
  await click('.tracker button')
  await fill('form input', 'Follow-up')
  await click('footer .primary')
  expect(root.querySelector('article h3')?.textContent).toContain('Follow-up')
  for (const [index, category] of ['Email', 'Reminder', 'Jira'].entries()) {
    await click('article .add')
    expect(root.querySelectorAll('.choices button:disabled')).toHaveLength(index)
    expect(root.querySelector('[aria-pressed=true]')?.textContent).toBe(category)
    if (category === 'Email')
      expect(root.querySelector('form aside')?.textContent).toContain('Priya')
    await fill('form textarea', `Test ${category}`)
    await click('footer .primary')
  }
  expect(root.querySelector('article')?.querySelector('.add')).toBeNull()
  await click('article input')
  app.unmount()
  const restored = createApp(App)
  restored.mount(root)
  expect(root.querySelector('article')?.querySelectorAll('label')).toHaveLength(3)
  expect(root.querySelector('article .done')?.textContent).toContain('Test Email')
  restored.unmount()
  root.remove()
})
