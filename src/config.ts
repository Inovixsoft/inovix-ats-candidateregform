/**
 * Project-wide switches.
 *
 * REQUIRE_FIELDS: turns required-field checks on or off.
 *   true  = normal behaviour: red asterisks show, and Next, the step bar and
 *           Submit are blocked until required fields are filled in correctly.
 *   false = testing mode: no asterisks, no error messages, and every step can
 *           be reached freely. All checking code stays in place, unchanged.
 * Set it back to true once the project is finished.
 */
export const REQUIRE_FIELDS = false;

/** Base URL of the backend, read from VITE_API_URL in the .env file. Never hardcode it here. */
export const API_BASE_URL: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

/**
 * True once VITE_API_URL is set. Until then the form makes no server calls at
 * all, so every step can be clicked through: nothing is saved or uploaded,
 * "Save and finish later" is hidden, and Submit just shows the thank-you page.
 */
export const BACKEND_CONNECTED = API_BASE_URL !== '';

/** Job shown when the page is opened without ?job=<id>, read from VITE_DEFAULT_JOB_ID. Optional. */
export const DEFAULT_JOB_ID: string = import.meta.env.VITE_DEFAULT_JOB_ID ?? '';
