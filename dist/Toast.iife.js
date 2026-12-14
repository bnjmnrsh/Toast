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

    // Shared by every instance, so two instances never give out the same ID
    let ID = 0;

    const escapeAttrValue = function (value) {
      return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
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
       * @param {string} message Toast message, inserted as HTML: escape any untrusted text first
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

        if (dismiss) {
          toast.addEventListener('click', (e) => {
            if (e.target.matches('.toast-close')) toast.remove();
          });
        }

        prepend
          ? publicAPIs.target.prepend(toast)
          : publicAPIs.target.append(toast);

        // Populate message 1ms later so it will be announced by screen readers, thanks Heydon.
        setTimeout(() => {
          toast.innerHTML = content;
        }, 1);

        if (autohide > 0) {
          setTimeout(() => toast.remove(), autohide);
        }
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
        toasts.forEach((toast) => toast.remove());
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
