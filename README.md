# SPA.js

UniversalSPA is a tiny, zero-dependency JavaScript plugin for converting a traditional multi-page site into a smooth single-page application (SPA) experience.

It works with plain HTML sites and server-rendered applications such as PHP, Laravel, CodeIgniter, and other backend frameworks.

## Features

- Intercepts internal link clicks and loads content via AJAX
- Replaces page content inside a configurable container
- Synchronizes page title and `.js-page-title` elements
- Supports browser back/forward navigation via `history.pushState`
- Automatically manages active link states (Laravel-style parent route highlighting)
- Adds a loading state class to the `body` during navigation
- Emits a custom `spa:loaded` event after each successful page transition

## Installation

Copy `spa.js` or `spa.min.js` into your project and include it in your HTML:

```html
<script src="spa.js"></script>
```

## Basic Usage

By default, the plugin initializes automatically and uses the container selector `#app`.

Your page should include a content wrapper like this:

```html
<div id="app">
  <!-- page content here -->
</div>
```

Then use normal anchor links for internal navigation:

```html
<a href="/about">About</a>
<a href="/blog">Blog</a>
```

## Configuration

The plugin initializes automatically on load. Manual configuration is optional when you want to override defaults.

```html
<script>
  window.SPA = new UniversalSPA({
    container: '#app',
    loadingClass: 'spa-loading'
  });
</script>
```

### Supported options

- `container` — CSS selector for the content wrapper (default: `#app`)
- `loadingClass` — CSS class added to the body during navigation (default: `spa-loading`)

## How it Works

The plugin:

1. Listens for clicks on internal anchor tags
2. Prevents browser navigation for valid SPA links
3. Fetches the target page via AJAX
4. Parses the returned HTML and replaces the container content
5. Updates the document title and page heading text
6. Updates active link classes
7. Pushes the new URL into browser history
8. Fires a `spa:loaded` event for custom hooks

## Link Handling Rules

The plugin ignores links when:

- `href` is empty or begins with `#`
- `href` starts with `mailto:`, `tel:`, or `javascript:`
- the link has `target="_blank"`
- the link has `download`
- the link has `no-spa`
- the link is external to the current origin

## Events

Listen for navigation completion using the `spa:loaded` event:

```js
document.addEventListener('spa:loaded', event => {
  console.log('Loaded:', event.detail.url);
});
```

## Styling

The plugin adds a loading class to the `<body>` element during page transitions. Use CSS to show a spinner or loading indicator:

```css
body.spa-loading {
  cursor: progress;
}
```

## Example HTML Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Dashboard</title>
</head>
<body>
  <nav>
    <a href="/">Home</a>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
  </nav>

  <div id="app">
    <h1 class="js-page-title">Welcome</h1>
    <p>Page content here.</p>
  </div>

  <script src="spa.js"></script>
</body>
</html>
```

## Author

Qasim Sarwari

## License

MIT
