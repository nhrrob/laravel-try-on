# laravel-try-on: notes

A public MIT Composer package (`nhrrob/laravel-try-on`): a Blade component that
lets a shopper try a garment on their own photo, in the browser. First used by
Poshak (nhrrob/poshak, issue #108). The plan and the free/paid question are in
nhrrob/poshak #106 and #107.

## Rules

- **The photo never leaves the browser.** No route, upload, storage or
  outside request for the free try-on. An AI driver, if added, is opt-in, uses
  the shop's own key, and asks the shopper before sending a photo.
- **No build step, no JS library.** `resources/js/try-on.js` and
  `resources/css/try-on.css` are plain files, put inline on the page once by
  the component (`@once`).
- **Public repository.** Pricing, competitors and paid plans stay out of it.
- Every text goes through `__()` and has Bangla in `lang/bn.json`; a test fails otherwise.
- PHP 8.2+, Laravel 11 to 13. Namespace `NHRRob\TryOn`, config `try-on`,
  CSS classes `try-on-`, data attributes `data-try-on-`.
- Branches: work on a branch, pull request into `main`. Releases: a `v<x.y.z>`
  tag on `main`, with a CHANGELOG section. No AI tool attribution in commits
  or pull requests.

## Commands

```
composer test
composer lint     # pint --test
```

Check a change to the script in a real browser at 390px: pick a photo, drag,
resize, save, close.
