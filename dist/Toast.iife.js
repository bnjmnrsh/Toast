/* ! @preserve @bnjmnrsh/toast v0.1.0 | (c) 2026 bnjmnrsh | ISC | git+https://github.com/bnjmnrsh/Toast.git */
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

    const escapeAttrValue = function (value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    };

    const Constructor = function (options = {}) {
      let ID = 0;
      const timers = new Map();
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
       * Clear any pending announce or autohide timers for a given toast ID.
       *
       * @param {string} id Toast identifier
       */
      const clearToastTimers = function (id) {
        const entry = timers.get(id);
        if (!entry) return
        clearTimeout(entry.announceTimer);
        clearTimeout(entry.autohideTimer);
        timers.delete(id);
      };

      /**
       * Create new toast messages.
       *
       * @param {string} message Toast message string
       * @param {number} [autohide=0] Default 0, or autohide after specified milliseconds
       * @param {boolean} [dismiss=false] Outputs a dismiss button
       * @param {boolean} [prepend=true] Prepend instead of append the toast
       * @param {string[]} [classes=[]] An array of supplemental classes
       * @param {string|boolean} [id=false] Pass in your own ID instead of using the internal generator
       * @returns {string} ID for the toast message just created
       */
      publicAPIs.create = function (
        message,
        autohide = 0,
        dismiss = false,
        prepend = true,
        classes = [],
        id = false
      ) {
        if (!message || typeof message !== 'string') {
          throw new Error('Toast.js requires a message string!')
        }
        id = id ? String(id) : toastID();
        const toast = document.createElement('div');

        toast.setAttribute('role', 'alert');
        toast.setAttribute('data-toast-id', id);
        toast.classList.add(publicAPIs.className, ...classes.filter(Boolean));

        const content = dismiss
          ? `${message} <button type="button" class="toast-close" aria-label="close">&#x2715;</button>`
          : `${message}`;

        const handleClose = function (e) {
          if (!e.target.matches('.toast-close')) return
          clearToastTimers(id);
          toast.removeEventListener('click', handleClose);
          toast.remove();
        };

        if (dismiss) {
          toast.addEventListener('click', handleClose);
        }

        prepend
          ? publicAPIs.target.prepend(toast)
          : publicAPIs.target.append(toast);

        // Populate message 1ms later so it will be announced by screen readers, thanks Heydon.
        const announceTimer = setTimeout(() => {
          toast.innerHTML = content;
        }, 1);

        let autohideTimer = null;
        if (autohide > 0) {
          autohideTimer = setTimeout(() => {
            clearToastTimers(id);
            if (dismiss) {
              toast.removeEventListener('click', handleClose);
            }
            toast.remove();
          }, autohide);
        }

        clearToastTimers(id);
        timers.set(id, { announceTimer, autohideTimer });
        return id
      };

      /**
       * Remove toasts from DOM.
       *
       * @param {string} id ID of the toast to be removed from the DOM
       * @returns {object|boolean} The Toast instance if removed, or false if not found
       */
      publicAPIs.destroy = function (id) {
        if (!id) return false
        const key = String(id);
        clearToastTimers(key);
        const target = document.querySelector(
          `[data-toast-id="${escapeAttrValue(key)}"]`
        );
        if (target) {
          target.remove();
          return publicAPIs
        }
        return false
      };
      return publicAPIs
    };
    return Constructor
  })();

  exports.Toast = Toast;

  return exports;

})({});
//# sourceMappingURL=Toast.iife.js.map
