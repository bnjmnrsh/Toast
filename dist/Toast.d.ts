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
export const Toast: ToastConstructor;
/**
 * Where an instance puts its toasts, and their base class.
 */
export type ToastSettings = {
    /**
     * CSS selector for the element that holds the toasts
     */
    selector: string;
    /**
     * Base class for every toast
     */
    className: string;
};
/**
 * Options for one toast.
 */
export type ToastOptions = {
    /**
     * Hide the toast after this many milliseconds, or 0 to keep it
     */
    autohide?: number | undefined;
    /**
     * Add a dismiss button
     */
    dismissible?: boolean | undefined;
    /**
     * Prepend instead of append the toast
     */
    prepend?: boolean | undefined;
    /**
     * An array of supplemental classes
     */
    classes?: string[] | undefined;
    /**
     * Pass in your own ID instead of using the internal generator
     */
    id?: string | number | false | undefined;
    /**
     * Treat the message as HTML. It is not sanitised, so never use this with untrusted text
     */
    html?: boolean | undefined;
};
/**
 * The `detail` of a Toast event.
 */
export type ToastEventDetail = {
    /**
     * What happened to the toast
     */
    action: "create" | "destroy";
    /**
     * The toast's ID
     */
    id: string | null;
    /**
     * The message it was created with
     */
    message: string | null;
    /**
     * Why it was removed, or null on create
     */
    reason: "destroy" | "dismiss" | "autohide" | null;
    /**
     * The toast
     */
    toast: Element;
};
/**
 * What `new Toast()` gives you.
 */
export type ToastInstance = {
    /**
     * The settings in use
     */
    settings: ToastSettings;
    /**
     * Base class for every toast
     */
    className: string;
    /**
     * The element that holds the toasts
     */
    target: Element;
    /**
     * Create a toast, and get its ID
     */
    create: (message: string, options?: ToastOptions) => string;
    /**
     * Remove every toast with this ID, or get false if there are none
     */
    destroy: (id: string) => ToastInstance | false;
};
export type ToastConstructor = {
    new (options?: Partial<ToastSettings>): ToastInstance;
};
