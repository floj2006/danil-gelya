# Danil & Angelina Wedding Invitation

React/Vite wedding invitation site prepared for Vercel.

## Local Development

```bash
npm install
npm run dev
```

## Vercel Setup

1. Import `https://github.com/floj2006/danil-gelya` in Vercel.
2. Use the detected Vite settings:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables:
   - `TELEGRAM_BOT_TOKEN` - token from BotFather.
   - `TELEGRAM_CHAT_ID` - target chat id. Default value is `@urlifeuselessugonnatilldie`, but for a private chat Telegram usually requires a numeric chat id after the bot has been started by that user.
4. Deploy.

## Checks

```bash
npm run build
npm audit
```
