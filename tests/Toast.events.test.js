import { Toast } from '../src/Toast'
import {
  expect,
  jest,
  test,
  describe,
  beforeEach,
  afterEach
} from '@jest/globals'

describe('Toast events:', () => {
  let toaster
  let events
  const listener = (e) => events.push(e.detail)

  beforeEach(() => {
    jest.useFakeTimers()
    document.body.innerHTML = '<div id="area"></div><div id="other"></div>'
    toaster = new Toast({ selector: '#area' })
    events = []
    document.addEventListener('Toast', listener)
  })

  afterEach(() => {
    document.removeEventListener('Toast', listener)
    jest.useRealTimers()
  })

  test('create() emits "create" with the new toast already on the page.', () => {
    let onPage
    const check = (e) => (onPage = e.detail.toast.isConnected)
    document.addEventListener('Toast', check, { once: true })
    const id = toaster.create('hello')

    expect(onPage).toBe(true)
    expect(events).toEqual([
      {
        action: 'create',
        id,
        message: 'hello',
        reason: null,
        toast: document.querySelector(`[data-toast-id="${id}"]`)
      }
    ])
  })

  test.each([
    ['destroy', {}, (id) => toaster.destroy(id)],
    ['autohide', { autohide: 3000 }, () => jest.advanceTimersByTime(3000)],
    [
      'dismiss',
      { dismissible: true },
      () => document.querySelector('.toast-close').click()
    ]
  ])(
    'removing a toast emits "destroy" once, with the reason "%s".',
    (reason, options, remove) => {
      const id = toaster.create('hello', options)
      const toast = document.querySelector(`[data-toast-id="${id}"]`)
      jest.advanceTimersByTime(1)
      events = []

      remove(id)
      jest.runAllTimers()

      expect(events).toEqual([
        { action: 'destroy', id, message: 'hello', reason, toast }
      ])
      expect(toast.isConnected).toBe(false)
    }
  )

  test('a toast removed before its autohide time emits only one event.', () => {
    const id = toaster.create('hello', { autohide: 3000 })
    events = []
    toaster.destroy(id)
    jest.runAllTimers()
    expect(events.map(({ reason }) => reason)).toEqual(['destroy'])
  })

  test('destroy() emits one event for each toast that shares an ID.', () => {
    toaster.create('one', { id: 'same', prepend: false })
    toaster.create('two', { id: 'same', prepend: false })
    events = []
    toaster.destroy('same')
    expect(events.map(({ message }) => message)).toEqual(['one', 'two'])
  })

  test('events are sent from the element that holds the toast.', () => {
    const other = new Toast({ selector: '#other' })
    const onArea = jest.fn()
    document.querySelector('#area').addEventListener('Toast', onArea)

    const id = other.create('elsewhere')
    toaster.destroy(id) // any instance can remove any toast
    expect(onArea).not.toHaveBeenCalled()
    expect(events.length).toBe(2)

    toaster.destroy(toaster.create('here'))
    expect(onArea).toHaveBeenCalledTimes(2)
  })

  test('message is null for a toast that Toast did not create.', () => {
    document.querySelector('#area').innerHTML = '<p data-toast-id="own">Hi</p>'
    toaster.destroy('own')
    expect(events[0]).toMatchObject({ id: 'own', message: null })
  })

  test('a toast the page has already removed emits nothing.', () => {
    toaster.create('hello', { autohide: 3000 })
    events = []
    document.querySelector('#area').innerHTML = ''
    jest.runAllTimers()
    expect(events).toEqual([])
  })
})
