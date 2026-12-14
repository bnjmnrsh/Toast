/* ! @preserve @bnjmnrsh/toast v0.2.0 | (c) 2026 bnjmnrsh | ISC | git+https://github.com/bnjmnrsh/Toast.git */
var _bnjmnrsh_toast = (function (exports) {
  'use strict';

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

    const escapeAttrValue = function (value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    };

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
     * @param {Element} target The element that holds the toast
     * @param {Element} toast The toast
     * @param {string} action 'create' or 'destroy'
     * @param {string|null} [reason=null] Why the toast was removed: 'destroy', 'dismiss' or 'autohide'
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
     * @param {string} reason 'destroy', 'dismiss' or 'autohide'
     */
    const remove = function (toast, reason) {
      const target = toast.parentNode;
      if (!target) return
      toast.remove();
      emit(target, toast, 'destroy', reason);
    };

    const Constructor = function (options = {}) {
      const publicAPIs = {};
      publicAPIs.settings = { ...settings, ...options };
      publicAPIs.className = publicAPIs.settings.className;
      publicAPIs.target = document.querySelector(publicAPIs.settings.selector);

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
       * @param {object} [options={}] Options for this toast
       * @param {number} [options.autohide=0] Hide the toast after this many milliseconds, or 0 to keep it
       * @param {boolean} [options.dismissible=false] Add a dismiss button
       * @param {boolean} [options.prepend=true] Prepend instead of append the toast
       * @param {string[]} [options.classes=[]] An array of supplemental classes
       * @param {string|boolean} [options.id=false] Pass in your own ID instead of using the internal generator
       * @param {boolean} [options.html=false] Treat the message as HTML. It is not sanitised, so never use this with untrusted text
       * @returns {string} ID for the toast message just created
       */
      publicAPIs.create = function (message, options = {}) {
        if (!message || typeof message !== 'string') {
          throw new Error('Toast.js requires a message string!')
        }
        if (!isObject(options)) {
          throw new Error(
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
            if (e.target.matches('.toast-close')) remove(toast, 'dismiss');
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
       * @returns {object|boolean} The Toast instance if removed, or false if not found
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
    return Constructor
  })();

  exports.Toast = Toast;

  return exports;

})({});
//# sourceMappingURL=Toast.iife.js.map
