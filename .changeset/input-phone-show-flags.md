---
'@ptrn/react': minor
---

InputPhone and InputPhoneField: `showFlags`, a boolean, replaces `renderFlag`. Rename `renderFlag={false}` to `showFlags={false}`. A function that draws your own flags is no longer supported; the built-in Flag is always used.
