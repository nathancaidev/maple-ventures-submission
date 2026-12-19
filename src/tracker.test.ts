// @vitest-environment happy-dom
import { beforeEach, expect, it } from 'vite-plus/test'
import { createApp, nextTick } from 'vue'
import App from './App.vue'

beforeEach(() => localStorage.clear())

it('keeps duplicates independent and opens blank meetings without client-specific data', async () => {
  const root = document.body.appendChild(document.createElement('div'))
  const app = createApp(App)
  app.mount(root)
  await click('article input')
  await click('.meetings button.outline')
  await click('footer .primary')
  expect(root.querySelector('h1')?.textContent).toContain('(copy)')
  expect(root.querySelector('article .done')).not.toBeNull()
  await click('article input')
  await click('.meetings .primary')
  await fill('form label:nth-child(1) input', 'New project')
  await fill('form label:nth-child(2) input', 'Friday')
  await fill('form label:nth-child(3) input', 'Nelson')
  await click('footer .primary')
  app.unmount()
  const restored = createApp(App)
  restored.mount(root)
  expect(root.querySelector('h1')?.textContent).toBe('New project')
  expect(root.querySelector('article, aside, .questions')).toBeNull()
  const select = root.querySelector('select')!
  expect(select.options).toHaveLength(3)
  select.selectedIndex = 0
  select.dispatchEvent(new Event('change'))
  await nextTick()
  expect(root.querySelector('article .done')).not.toBeNull()
  expect(root.querySelector('aside')?.textContent).toContain('Priya')
  restored.unmount()
  root.remove()
})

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
