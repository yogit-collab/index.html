# WhatsApp Audio → AI → Google Calendar (n8n workflow)

Send a **voice message on WhatsApp** describing an event, and this n8n workflow
transcribes it, extracts the event details with AI, creates the event in your
**Google Calendar**, and replies to you on WhatsApp with a confirmation.

> Example: send a voice note saying *"Dentist appointment tomorrow at 3pm for
> one hour"* → the workflow adds "Dentist appointment" to your calendar for the
> right date/time and messages you back the link.

## Flow

```
WhatsApp Trigger (incoming message)
        │
   Is Audio Message? ──no──► Ask For Voice Note (WhatsApp reply)
        │ yes
   Get Media URL  (WhatsApp Cloud API)
        │
   Download Audio (binary voice note)
        │
   Transcribe Audio (OpenAI Whisper)  → text
        │
   Extract Event (GPT, JSON output)   → title / start / end / description / location
        │
   Normalize Event Fields
        │
   Create Calendar Event (Google Calendar)
        │
   WhatsApp Confirmation (reply with event + link)
```

## Import

1. In n8n, open **Workflows → Import from File**.
2. Select `whatsapp-audio-calendar.workflow.json`.
3. Fill in the credentials and the two placeholders (see below).
4. Toggle the workflow **Active**.

## Required credentials

| Node(s) | Credential type in n8n | What you need |
|---|---|---|
| WhatsApp Trigger, Get Media URL, Download Audio, WhatsApp Confirmation, Ask For Voice Note | **WhatsApp API** (Meta Cloud API) | System-user access token + verify token |
| Transcribe Audio, Extract Event | **OpenAI API** | OpenAI API key |
| Create Calendar Event | **Google Calendar OAuth2 API** | Google account with Calendar access |

## Placeholders to replace

After importing, do a find/replace or edit the nodes:

- `REPLACE_WITH_YOUR_PHONE_NUMBER_ID` — your WhatsApp **Phone Number ID** from the
  Meta developer dashboard (used in the two "send" nodes).
- Credential IDs (`REPLACE_WITH_..._CREDENTIAL_ID`) — these auto-resolve when you
  select your saved credential in each node's dropdown, so you usually just pick
  the credential rather than editing the JSON.

## Setup notes

### WhatsApp (Meta Cloud API)
1. Create an app at <https://developers.facebook.com> and add the **WhatsApp** product.
2. Copy the **Phone Number ID** and create a permanent **System User access token**.
3. In the **WhatsApp Trigger** node, n8n gives you a webhook URL — register it in
   the Meta dashboard under *WhatsApp → Configuration → Webhook* and subscribe to
   the **messages** field.

### OpenAI
- Any account with API access works. The workflow uses **Whisper** for
  transcription and **gpt-4o-mini** for extraction (change the model in the
  *Extract Event* node if you prefer another).

### Google Calendar
- Connect a Google Calendar OAuth2 credential. The event is created on your
  `primary` calendar — change the **Calendar** field in *Create Calendar Event*
  to target a different calendar.

## Customizing

- **Time zone / relative dates**: the *Extract Event* node is told today's date,
  time and the n8n instance time zone so "tomorrow", "next Monday", "in 2 hours"
  resolve correctly. Make sure your n8n instance time zone (Settings) matches you.
- **Default duration**: events with no stated length default to 60 minutes
  (editable in the *Extract Event* system prompt).
- **Text messages too**: currently only audio messages create events; text
  messages get a prompt to send a voice note. To also handle typed text, branch
  the `false` output of *Is Audio Message?* straight into *Extract Event* using
  `{{ $json.messages[0].text.body }}` as the input.

## Files

- `whatsapp-audio-calendar.workflow.json` — the importable n8n workflow.
