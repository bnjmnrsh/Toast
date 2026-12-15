[![GitHub package.json version](https://img.shields.io/github/package-json/v/bnjmnrsh/Toast)](https://github.com/bnjmnrsh/Toast)
[![GitHub license](https://img.shields.io/github/license/bnjmnrsh/Toast)](https://github.com/bnjmnrsh/Toast/blob/main/LICENSE)
[![GitHub file size in bytes](https://img.shields.io/github/size/bnjmnrsh/Toast/dist/Toast.min.js)](https://raw.githubusercontent.com/bnjmnrsh/Toast/main/dist/Toast.min.js)
![GitHub last commit](https://img.shields.io/github/last-commit/bnjmnrsh/Toast)
[![GitHub issues](https://img.shields.io/github/issues/bnjmnrsh/Toast)](https://github.com/bnjmnrsh/Toast/issues)
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/bnjmnrsh/Toast/github-actions.yml)
![Branches](./badges/coverage-branches.svg)
![Functions](./badges/coverage-functions.svg)
![Lines](./badges/coverage-lines.svg)
![Statements](./badges/coverage-statements.svg)
![Jest coverage](./badges/coverage-jest%20coverage.svg)

# @bnjmnrsh/toast.js

__A utility for managing toast-like UI notifications.__

And here is a bare-bones CodePen demo: [https://codepen.io/bnjmnrsh/pen/vYPyJXQ](https://codepen.io/bnjmnrsh/pen/vYPyJXQ)

## Table of Contents

- [Installation](#installation-)
- [What's this about](#whats-this-about-)
- [Usage](#usage-)
- [Targeting](#targeting-)
- [Classes & IDs](#classes--ids-)
- [Methods](#methods-)
- [Events](#events-)
- [Styling](#styling-)
- [Notes on a11y](#notes-on-a11y-)
- [Types](#types-)
- [Upgrading from 0.1](#upgrading-from-01-)
- [Licence](#licence-isc-)

## Installation [↑](#table-of-contents)

Use npm to install the latest version of `Toast.js` from GitHub.

```bash
npm i https://github.com/bnjmnrsh/Toast
```

A specific tag can be targeted by appending a hash and the tag name to the URL:

```bash
npm i https://github.com/bnjmnrsh/Toast#v0.2.1
```

TypeScript types are included: see [Types](#types-).

---

## What's this about [↑](#table-of-contents)

`Toast.js` is a flexible utility to create and manage browser toast-type notifications, with basic accessibility baked in. It offers a range of configuration options, including custom classes, autohide, and more.

---

## Usage [↑](#table-of-contents)

```javascript
import { Toast } from '@bnjmnrsh/toast'

const toaster = new Toast({ selector: 'body', className: 'toast' }) // defaults
toaster.create("Hi, I'm a toast!")
toaster.create('Saved!', { autohide: 3000, dismissible: true })
```

See notes on [Toast Instantiation](#new-toast----toast-object).

---

## Targeting [↑](#table-of-contents)

Each `Toast()` instance can be attached to a different target parent node via its `selector` option, allowing you to use multiple areas of your UI to display notifications. Further, subsequent notifications can be prepended or appended within the target. See notes on [Toast Instantiation](#new-toast----toast-object) and [`Toast.create()`](#toastcreate----id-string) for details.

```javascript
const toaster = new Toast({ selector: '#my-target' })
```

---

## Classes & IDs [↑](#table-of-contents)

`Toast.js` provides a few ways to target notifications on the DOM:

### Custom toast classes
When creating new toasts, you can optionally add an array of classes, allowing for different types of message styling, such as `warnings`.

### `data-toast-id`
`Toast()` assigns a unique identifier to each notification on a `data-toast-id` attribute. You may optionally pass in your own ID instead when creating new notifications using `Toast().create()`.

```javascript
toaster.create("I'm a toast!", {
  classes: ['-is-warning', '-is-large'],
  id: 'awesome-toast-123321'
})
```

See [`Toast.create()`](#toastcreate----id-string) for full details.

---

## Methods [↑](#table-of-contents)

### `new Toast()` --> Toast object

Instantiate a new Toast. Accepts an optional object with `selector` and `className` properties.

```javascript
const toaster = new Toast({
  selector: '#my-target-el', // target element selector to attach toasts to, defaults to 'body'
  className: 'my-toast' // base class for all toasts, defaults to 'toast'
})
```

---

### `Toast.create()` --> ID string

Trigger a new notification to be added to the DOM. `Toast.create()` returns the `id` assigned to the toast's `data-toast-id` attribute as a string.

```javascript
toaster.create(message, {
  autohide: 0,        // {number} remove the toast after this many milliseconds, 0 keeps it
  dismissible: false, // {boolean} add a close button
  prepend: true,      // {boolean} false adds the toast to the end of the target element instead
  classes: [],        // {string[]} extra classes for the toast container
  id: false,          // {string|boolean} your own ID for `data-toast-id`; if falsy, Toast generates one
  html: false         // {boolean} treat the message as HTML
})
```

Only `message` is required. The values shown are the defaults. `Toast.create()` throws a `TypeError` if `message` is missing or is not a string, or if the options are not an object.

Messages are shown as plain text. To include links or other markup, set `html: true`:

```javascript
toaster.create('Your file is ready. <a href="/files">View files</a>', { html: true })
```

> ⚠️ NOTE: `Toast.js` does not sanitise HTML. Never use `html: true` with text from users, URLs or APIs, as it could run scripts on your page.

---

### `Toast.destroy()` --> Toast object | false

Removes a toast notification from the DOM by targeting the ID found on the toast's `data-toast-id` attribute. If several toasts share that ID, all of them are removed. Returns the `Toast` instance for chaining, or `false` if no matching toast was found.

```javascript
toaster.destroy(
  id // {string}
)
```

Usage:
```javascript
const toaster = new Toast()
const myToast = toaster.create("I'm a toast!")
toaster.destroy(myToast)
```

---

## Events [↑](#table-of-contents)

`Toast.js` emits a `Toast` custom event whenever a toast is created or removed. Events start at the element that holds the toast and bubble up to the `document`.

```javascript
document.addEventListener('Toast', (e) => {
  const { action, id, reason } = e.detail
  console.log(action, id, reason) // 'destroy', 'body-0', 'autohide'
})
```

The `detail` property contains:

| Property  | Value                                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------- |
| `action`  | `'create'` or `'destroy'`                                                                                                   |
| `id`      | The toast's ID                                                                                                              |
| `message` | The message passed to `Toast.create()`                                                                                      |
| `reason`  | Why the toast was removed: `'destroy'` (by `Toast.destroy()`), `'dismiss'` (close button) or `'autohide'`. `null` on create |
| `toast`   | The toast element. On create it is still empty, see [Notes on a11y](#notes-on-a11y-). On destroy it has left the page       |

The `create` event fires before `Toast.create()` returns.

---

## Styling [↑](#table-of-contents)

`Toast.js` doesn't ship with any CSS styles; below is a basic toast example:

```css
.toast {
  display: flex;
  position: relative;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin: 5px;
  padding: 5px;
  border: 1px solid;
  border-radius: 5px;
  background: lightgrey;
  color: #121111;
}
.toast .toast-close {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 1px solid;
  border-radius: 100px;
  line-height: 1;
  text-align: center;
}
```

---

## Notes on a11y [↑](#table-of-contents)

There are a few minimum accessibility requirements that `Toast.js` implements. Firstly, all toast messages are given the ARIA `role="alert"` attribute. This role by itself, however, is not enough to make screen readers announce a notification, as this role only flags to screen readers that any content in this node should be announced as an alert once it detects a change. No announcement will be made if the DOM element and its content are added together. To get around this limitation, `Toast.js` first appends/prepends the notification to the DOM, and then a millisecond later, populates the toast message inside. This delay won't be noticed by users, but it is enough to trigger an announcement by screen readers[^1].

While `Toast.js` puts in place a strong foundation of HTML and basic behaviour, the accessibility of any component is dependent on how it is styled and implemented. It's best to review your own implementation regularly to understand how it may be affecting your users.

[^1]: Credit here goes to Heydon Pickering, who is the first person I am aware of covering the technique in the book/website [Inclusive Components](https://inclusive-components.design/).

Further Reading:

- [W3C: ARIA Authoring Practices: Alert](https://w3c.github.io/aria-practices/#alert)
- [W3C: Notifications and Feedback](https://www.w3.org/WAI/perspective-videos/notifications/)
- [Inclusive Components: Notifications | Heydon Pickering](https://inclusive-components.design/notifications/)

---

## Types [↑](#table-of-contents)

`Toast.js` is written in JavaScript, and comes with types for TypeScript. Editors such as VS Code also use them to suggest options in plain JavaScript.

```typescript
import { Toast, type ToastEventDetail, type ToastOptions } from '@bnjmnrsh/toast'

const options: ToastOptions = { autohide: 3000, dismissible: true }
const toaster = new Toast({ selector: 'body' })
toaster.create('Saved!', options)

document.addEventListener('Toast', (e) => {
  const { action, reason } = (e as CustomEvent<ToastEventDetail>).detail
  console.log(action, reason)
})
```

To have mistakes reported in a JavaScript file too, add `// @ts-check` at the top. You can then use the types in comments:

```javascript
// @ts-check
import { Toast } from '@bnjmnrsh/toast'

/** @type {import('@bnjmnrsh/toast').ToastOptions} */
const options = { autohide: 3000 }
new Toast().create('Saved!', options)
```

| Type               | What it describes                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `ToastSettings`    | What you pass to [`new Toast()`](#new-toast----toast-object): `selector` and `className`          |
| `ToastOptions`     | The options for [`Toast.create()`](#toastcreate----id-string)                                     |
| `ToastInstance`    | What `new Toast()` returns                                                                        |
| `ToastEventDetail` | The `e.detail` of [events](#events-)                                                              |
| `ToastConstructor` | `Toast` itself                                                                                    |

---

## Upgrading from 0.1 [↑](#table-of-contents)

Version 0.2.0 changes `Toast.create()` in two ways:

- **Options are now an object.** Passing them in order throws a `TypeError`.
- **Messages are now plain text.** If a message contains markup, add `html: true`.

```javascript
// 0.1
toaster.create('<b>Saved!</b>', 3000, true, false, ['-is-large'], 'my-id')

// 0.2
toaster.create('<b>Saved!</b>', {
  autohide: 3000,
  dismissible: true,
  prepend: false,
  classes: ['-is-large'],
  id: 'my-id',
  html: true
})
```

---

## LICENCE [ISC](./LICENSE) [↑](#table-of-contents)
Copyright (c) 2022 Benjamin O. Rush ([bnjmnrsh](https://github.com/bnjmnrsh)).