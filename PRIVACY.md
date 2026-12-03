# Privacy policy

Thunder Lightning **does not collect or send any data to its authors**. It has no analytics and no telemetry.

- **Local data:** settings, the screener lists, and your snoozed, scheduled and follow-up messages are kept in Thunderbird's local extension storage (`storage.local`). They never leave your computer.
- **AI assistant (off by default):** content is sent only when you enable the assistant and run an action, and only the text that action needs (the message, the thread or your draft). It goes to the provider you chose:
  - *Claude:* sent to `api.anthropic.com` with your own API key, under [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy). By default, the add-on asks you to confirm before the first request of each session.
  - *Apple Intelligence:* processed on your Mac, on-device, through the native helper.
  - *Ollama:* sent to the server you configure (usually your own computer).
- **Smart notifications (off by default):** the kind of email, the excerpt and the avatar are worked out on your computer. If you choose AI summaries, new emails from people are summarised by on-device Apple Intelligence or your Ollama server; a cloud provider is used only if you also turn on *Allow cloud AI providers for notification summaries*, because no confirmation can be shown for a notification. Contact photos are read from your local address books only if you grant the optional `addressBooksRead` permission.
- **Unsubscribe:** a request goes out only when you click *Unsubscribe*. It goes to the URL or address in the sender's `List-Unsubscribe` header, as a one-click HTTPS POST, an email, or by opening that page.
- **Tracker detection:** the analysis happens locally. The add-on never loads remote content.
