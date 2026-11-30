# Opening a module or patch from the site

The site hands work to the studio through ordinary links. No Patchable account
or personal-library entry is needed to open one.

## Modules

Link to `https://rack.patchable.cv/workshop?module=<encoded JSON URL>`. The
`module` parameter contains an absolute HTTP or HTTPS URL to a Workshop module
JSON file, encoded with `URLSearchParams`. It carries the file's address rather
than a module name, so modules outside the reader's collection work too.

For example:

```text
https://rack.patchable.cv/workshop?module=https%3A%2F%2Fpatchable.cv%2Fdownloads%2Fgrundton-oscillator.json
```

The JSON host must allow cross-origin reads from the studio. The site's
`/downloads/*` files allow public cross-origin reads; the studio fetches without
credentials. Keeping the definition in a file also avoids putting large module
definitions in query strings.

The Workshop consumes the parameter once, removing it from the address before
opening the file so reloading does not repeat the hand-off. A loading dialog
explains that the module is being downloaded and prepared. Cancel, Escape, the
close button, or the backdrop aborts the download and leaves the current module
untouched. The dialog closes automatically once preparation finishes, before
any error or confirmation dialog appears. The studio validates the
file with the existing module reader, asks about unfamiliar firmware, and asks
about unsaved Workshop changes before replacing the current module. Cancelling
or refusing a file leaves the current module intact. Download and validation
failures are explained in a dialog.

When the same definition is already in the personal library, the Workshop opens
that entry. If it is already open, its unsaved edits stay intact. Saving edits
updates that library entry rather than adding a duplicate. When several matching
entries exist, the one already open is preferred.

A definition that is not already owned opens as an editable copy. A matching
name and creator with different contents still opens the linked version as a
copy, leaving the saved version untouched. Definitions are compared as the
Workshop saves them, ignoring JSON property order and empty optional fields.
Saving the copy adds it to the library. The rack stays as it was.

## Patches

Use the studio's existing `/#patch=<packed patch>` links. These hold compressed,
versioned patch JSON in the URL fragment. The rack asks about unsaved patch
changes before importing it. The fragment is consumed once, so reload does not
import it again.

Patch links name their module dependencies; they do not carry the definitions
or custom sounds. Missing modules are reported and left out. Use a patch file
when custom sounds need to travel with the patch.
