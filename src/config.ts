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
