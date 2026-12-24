---
"@toyonix/web-kit": patch
---

`AppShell` loads the toyonix metrics script, which counts page views without cookies. To count clicks on
a link too, mark it with `data-metric="name"`. It does nothing on localhost.
