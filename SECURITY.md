# Security

Do not commit API keys, access tokens, account IDs, private media, generated work folders, or exported videos.

If you add a publishing integration, read credentials only from environment variables and keep `.env` files untracked. Rotate any credential immediately if it is committed, even when the commit is later deleted.

To report a security issue, open a GitHub issue that describes the affected file and behavior without including the secret itself.

## GoHighLevel publishing

The reel editor (`scripts/audio-reel/a14_editor.py`) never embeds a token, Location ID, user ID or account list. The user pastes the Private Integration Token and Location ID in the editor; they are kept only in that browser's `localStorage` and can be cleared with the «مسح» button. Social accounts are fetched live from Social Planner.
