# Selection Translator

**English** · [Русский](README.ru.md)

Select text on a page and click **Translate**. The translation opens beside the text in a movable panel. Works in Chrome, Yandex Browser and other Chromium browsers.

**[Download ZIP](https://github.com/mazixs/Selection-Translator/releases/latest/download/selection-translator-extension.zip)** · [What's new](CHANGELOG.md) · [Development](docs/development.md)

<p align="center">
  <img src="docs/images/selection-toolbar.png" width="380" alt="Selected phrase with the Translate button">
  <img src="docs/images/translation-panel-en.png" width="380" alt="English translation of the phrase with a language selector and copy button">
</p>

## Installation

1. Extract the ZIP to a folder you can keep. The browser loads the extension from this folder.
2. In Chrome, open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.

**To update**, extract the new ZIP into the same folder, reload the extension at `chrome://extensions` and refresh your open tabs.

## Using the extension

| Action                         | How                                                                                                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Translate a selection          | Click **Translate** on the toolbar or choose the translation command from the browser's context menu.                                                        |
| Translate and copy in one step | Click **⇄**. Keep the tab active and the panel open until the translation arrives.                                                                           |
| Copy text                      | Click **⧉** on the toolbar for the original text or in the panel for the translation.                                                                        |
| Change the target language     | Select a language in the panel header. The translation updates in place.                                                                                     |
| Move the panel                 | Drag any empty part of the header with a mouse or finger. With a keyboard, Tab to the header and use the arrow keys. Hold Shift to move one pixel at a time. |

The panel stays put as you scroll the page. Long translations scroll inside it. When you zoom or resize the browser, the panel moves just enough to stay on screen.

## Settings and privacy

Click **⋮** to open settings. You can hide the selection toolbar, adjust panel opacity, set a character limit or choose the interface language (English, Russian or Spanish).

When you request a translation, the extension sends the selected text to your provider. **Google web** works by default without a key. **Yandex Cloud Translate** requires an API key. **LibreTranslate** requires a direct service URL without redirects.

If Google fails or limits access, the extension can send the text to a second provider. It uses Yandex Cloud if a key is available, otherwise a configured LibreTranslate server. To prevent this, turn off **Translate with a second provider when Google limits access**.

<details>
<summary>How keys and translations are stored</summary>

Settings and API keys live in `chrome.storage.sync` and may sync across browsers. Content scripts receive only display preferences. Translation requests omit cookies and time out after 15 seconds per attempt.

The extension caches up to 200 translations in memory for up to 30 minutes. The cache clears when the background worker stops.

</details>

---

[Apache-2.0 license](LICENSE) · [Report an issue](https://github.com/mazixs/Selection-Translator/issues)
