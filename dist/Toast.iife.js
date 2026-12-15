/* ! @preserve @bnjmnrsh/toast v0.2.1 | (c) 2026 bnjmnrsh | ISC | git+https://github.com/bnjmnrsh/Toast.git */
var _bnjmnrsh_toast = (function (exports) {
  'use strict';

  /**
   * Where an instance puts its toasts, and their base class.
   *
   * @typedef {object} ToastSettings
   * @property {string} selector CSS selector for the element that holds the toasts
   * @property {string} className Base class for every toast
   */

  /**
   * Options for one toast.
   *
   * @typedef {object} ToastOptions
   * @property {number} [autohide=0] Hide the toast after this many milliseconds, or 0 to keep it
   * @property {boolean} [dismissible=false] Add a dismiss button
   * @property {boolean} [prepend=true] Prepend instead of append the toast
   * @property {string[]} [classes=[]] An array of supplemental classes
   * @property {string|number|false} [id=false] Pass in your own ID instead of using the internal generator
   * @property {boolean} [html=false] Treat the message as HTML. It is not sanitised, so never use this with untrusted text
   */

  /**
   * The `detail` of a Toast event.
   *
   * @typedef {object} ToastEventDetail
   * @property {'create'|'destroy'} action What happened to the toast
   * @property {string|null} id The toast's ID
   * @property {string|null} message The message it was created with
   * @property {'destroy'|'dismiss'|'autohide'|null} reason Why it was removed, or null on create
   * @property {Element} toast The toast
   */

  /**
   * What `new Toast()` gives you.
   *
   * @typedef {object} ToastInstance
   * @property {ToastSettings} settings The settings in use
   * @property {string} className Base class for every toast
   * @property {Element} target The element that holds the toasts
   * @property {(message: string, options?: ToastOptions) => string} create Create a toast, and get its ID
   * @property {(id: string) => ToastInstance|false} destroy Remove every toast with this ID, or get false if there are none
   */

  /**
   * @typedef {{new (options?: Partial<ToastSettings>): ToastInstance}} ToastConstructor
   */

  /**
   * A utility for managing toast-like UI messages.
   */
  const Toast = (function () {
    const settings = {
      selector: 'body',
      className: 'toast'
    };

    // Shared by every instance, so two instances never give out the same ID
    let ID = 0;

    // The message each toast was created with
    const messages = new WeakMap();

    /**
     * Make a value safe to use between double quotes in an attribute selector.
     *
     * @param {unknown} value The value to escape
     * @returns {string} The escaped value
     */
    const escapeAttrValue = function (value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    };

    /**
     * Test if a value is an object, and not an array, null or similar.
     *
     * @param {unknown} value The value to check
     * @returns {boolean} Whether it is an object
     */
    const isObject = function (value) {
      return Object.prototype.toString.call(value) === '[object Object]'
    };

    /**
     * Build the contents of a toast.
     *
     * @param {string} message Toast message
     * @param {boolean} html Treat the message as HTML instead of plain text
     * @param {boolean} dismissible Add a dismiss button
     * @returns {DocumentFragment} The message, and the button if there is one
     */
    const buildContent = function (message, html, dismissible) {
      const template = document.createElement('template');
      if (html) {
        template.innerHTML = message;
      } else {
        template.content.textContent = message;
      }

      if (dismissible) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'toast-close';
        button.setAttribute('aria-label', 'close');
        button.textContent = '✕';
        template.content.append(' ', button);
      }
      return template.content
    };

    /**
     * Emit a 'Toast' custom event from the element that holds the toast. It bubbles up to the document.
     *
     * @param {ParentNode} target The element that holds the toast
     * @param {Element} toast The toast
     * @param {ToastEventDetail['action']} action 'create' or 'destroy'
     * @param {ToastEventDetail['reason']} [reason=null] Why the toast was removed: 'destroy', 'dismiss' or 'autohide'
     */
    const emit = function (target, toast, action, reason = null) {
      target.dispatchEvent(
        new CustomEvent('Toast', {
          bubbles: true,
          detail: {
            action,
            id: toast.getAttribute('data-toast-id'),
            message: messages.get(toast) ?? null,
            reason,
            toast
          }
        })
      );
    };

    /**
     * Remove a toast from the page and emit an event, unless it has already gone.
     *
     * @param {Element} toast The toast to remove
     * @param {ToastEventDetail['reason']} reason 'destroy', 'dismiss' or 'autohide'
     */
    const remove = function (toast, reason) {
      const target = toast.parentNode;
      if (!target) return
      toast.remove();
      emit(target, toast, 'destroy', reason);
    };

    /**
     * Create an instance of Toast.
     *
     * @param {Partial<ToastSettings>} [options={}] Where to put the toasts, and their base class
     * @returns {ToastInstance} The instance
     */
    const Constructor = function (options = {}) {
      const publicAPIs = /** @type {ToastInstance} */ ({});
      publicAPIs.settings = { ...settings, ...options };
      publicAPIs.className = publicAPIs.settings.className;
      // This can be null, which is an error just below
      publicAPIs.target = /** @type {Element} */ (
        document.querySelector(publicAPIs.settings.selector)
      );

      if (!publicAPIs.target) {
        throw new Error(
          `Toast: the target element "${publicAPIs.settings.selector}" could not be found.`
        )
      }

      // Private Methods
      /**
       * Simple unique ID generator for toasts.
       * IDs are unique for the current session only.
       *
       * @returns {string} ID unique to the current session
       */
      const toastID = function () {
        return `${publicAPIs.settings.selector}-${ID++}`
      };

      /**
       * Create new toast messages.
       *
       * @param {string} message Toast message
       * @param {ToastOptions} [options={}] Options for this toast
       * @returns {string} ID for the toast message just created
       */
      publicAPIs.create = function (message, options = {}) {
        if (!message || typeof message !== 'string') {
          throw new TypeError('Toast.js requires a message string!')
        }
        if (!isObject(options)) {
          throw new TypeError(
            'Toast.create() takes an options object as its second argument.'
          )
        }
        const {
          autohide = 0,
          dismissible = false,
          prepend = true,
          classes = [],
          id: customId = false,
          html = false
        } = options;
        const id = customId ? String(customId) : toastID();
        const toast = document.createElement('div');

        toast.setAttribute('role', 'alert');
        toast.setAttribute('data-toast-id', id);
        toast.classList.add(publicAPIs.className, ...classes.filter(Boolean));
        messages.set(toast, message);

        if (dismissible) {
          toast.addEventListener('click', (e) => {
            if (/** @type {Element} */ (e.target).matches('.toast-close'))
              remove(toast, 'dismiss');
          });
        }

        prepend
          ? publicAPIs.target.prepend(toast)
          : publicAPIs.target.append(toast);

        // Populate message 1ms later so it will be announced by screen readers, thanks Heydon.
        setTimeout(() => {
          toast.append(buildContent(message, html, dismissible));
        }, 1);

        if (autohide > 0) {
          setTimeout(() => remove(toast, 'autohide'), autohide);
        }

        emit(publicAPIs.target, toast, 'create');
        return id
      };

      /**
       * Remove every toast with the given ID from the DOM.
       *
       * @param {string} id ID of the toast to be removed from the DOM
       * @returns {ToastInstance|false} The Toast instance if removed, or false if not found
       */
      publicAPIs.destroy = function (id) {
        if (!id) return false
        const toasts = document.querySelectorAll(
          `[data-toast-id="${escapeAttrValue(id)}"]`
        );
        if (!toasts.length) return false
        toasts.forEach((toast) => remove(toast, 'destroy'));
        return publicAPIs
      };
      return publicAPIs
    };
    return /** @type {ToastConstructor} */ (/** @type {unknown} */ (Constructor))
  })();

  exports.Toast = Toast;

  return exports;

})({});
//# sourceMappingURL=Toast.iife.js.map
