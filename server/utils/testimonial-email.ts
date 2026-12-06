interface TestimonialEmailInput {
  adminUrl: string
  siteUrl: string
  name: string
  role?: string | null
  message?: string | null
  hasDrawing: boolean
  hasAvatar: boolean
}

const COLORS = {
  page: '#6840ff',
  pageText: '#f4f4f4',
  card: '#f4f4f4',
  border: '#e6e6e6',
  title: '#201e1e',
  body: '#312e2e',
  muted: '#646363',
  brand: '#6840ff',
  onBrand: '#f4f4f4',
  panel: '#e6e6e6',
  divider: '#e6e6e6',
}

const DARK_COLORS = {
  page: '#201e1e',
  card: '#312e2e',
  border: '#312e2e',
  title: '#f4f4f4',
  body: '#e6e6e6',
  muted: '#b2b1b1',
  brand: '#c6ff33',
  onBrand: '#201e1e',
  panel: '#201e1e',
  divider: '#201e1e',
}

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"'

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[char] ?? char
  })
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const picked = parts.length > 1 ? [parts[0]!, parts[parts.length - 1]!] : parts
  return picked.map((part) => Array.from(part)[0] ?? '').join('').toLocaleUpperCase('fr-FR') || '?'
}

function formatReceivedAt(date = new Date()): string {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Europe/Paris',
  }).format(date)
}

export function renderTestimonialEmail(input: TestimonialEmailInput) {
  const receivedAt = formatReceivedAt()
  const name = escapeHtml(input.name)
  const role = input.role?.trim() ? escapeHtml(input.role) : ''
  const initials = escapeHtml(getInitials(input.name))
  const message = input.message?.trim() ?? ''
  const messageHtml = message
    ? escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>')
    : 'Aucun texte : le témoignage contient un dessin.'
  const excerpt = message.replace(/\s+/g, ' ').slice(0, 110)
  const preheader = `${escapeHtml(`${input.name} a laissé un témoignage. ${excerpt || 'Une note attend ta modération.'}`)}&zwnj;&nbsp;`.repeat(
    2,
  )
  const adminUrl = escapeHtml(input.adminUrl)
  const siteUrl = escapeHtml(input.siteUrl)
  const logoLight = escapeHtml(new URL('/img/logo-violet.png', input.siteUrl).toString())
  const logoDark = escapeHtml(new URL('/img/logo-lime.png', input.siteUrl).toString())
  const attachmentSummary = [
    input.hasDrawing ? 'Dessin joint' : '',
    input.hasAvatar ? 'Photo de profil jointe' : '',
  ]
    .filter(Boolean)
    .join(' · ')

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>Nouveau témoignage à modérer</title>
  <style>
    :root { color-scheme: light dark; supported-color-schemes: light dark; }
    body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; outline: none; text-decoration: none; }
    a { text-decoration: none; }
    @media only screen and (max-width: 620px) {
      .px { padding-left: 24px !important; padding-right: 24px !important; }
      .h1 { font-size: 25px !important; }
    }
    @media (prefers-color-scheme: dark) {
      .bg-page { background-color: ${DARK_COLORS.page} !important; }
      .bg-card { background-color: ${DARK_COLORS.card} !important; border-color: ${DARK_COLORS.border} !important; }
      .bg-panel { background-color: ${DARK_COLORS.panel} !important; }
      .bg-brand { background-color: ${DARK_COLORS.brand} !important; }
      .bg-divider { background-color: ${DARK_COLORS.divider} !important; }
      .c-title { color: ${DARK_COLORS.title} !important; }
      .c-body { color: ${DARK_COLORS.body} !important; }
      .c-muted { color: ${DARK_COLORS.muted} !important; }
      .c-brand { color: ${DARK_COLORS.brand} !important; }
      .c-on-brand { color: ${DARK_COLORS.onBrand} !important; }
      .c-page { color: ${DARK_COLORS.muted} !important; }
      .logo-light { display: none !important; }
      .logo-dark { display: block !important; max-height: none !important; overflow: visible !important; }
    }
  </style>
</head>
<body class="bg-page" style="margin: 0; padding: 0; background-color: ${COLORS.page};">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all; font-size: 1px; line-height: 1px;">
    ${preheader}
  </div>
  <table ${TABLE} width="100%" class="bg-page" bgcolor="${COLORS.page}" style="background-color: ${COLORS.page};">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table ${TABLE} width="100%" style="max-width: 600px; margin: 0 auto;">
          <tr>
            <td>
              <table ${TABLE} width="100%" class="bg-card" bgcolor="${COLORS.card}" style="background-color: ${COLORS.card}; border: 1px solid ${COLORS.border}; border-radius: 20px; border-collapse: separate;">
                <tr>
                  <td class="px" style="padding: 36px 40px 40px; font-family: ${FONT};">
                    <table ${TABLE} width="100%">
                      <tr>
                        <td align="left" valign="middle">
                          <img class="logo-light" src="${logoLight}" alt="Rémy Canal" height="32" style="display: block; height: 32px; width: auto;">
                          <img class="logo-dark" src="${logoDark}" alt="" height="32" style="display: none; max-height: 0; overflow: hidden; mso-hide: all; height: 32px; width: auto;">
                        </td>
                        <td align="right" valign="middle">
                          <span class="bg-brand c-on-brand" style="display: inline-block; padding: 7px 12px; border-radius: 999px; background-color: ${COLORS.brand}; color: ${COLORS.onBrand}; font-family: ${FONT}; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; line-height: 1; text-transform: uppercase;">
                            À modérer
                          </span>
                        </td>
                      </tr>
                    </table>

                    <h1 class="h1 c-title" style="margin: 36px 0 0; color: ${COLORS.title}; font-family: ${FONT}; font-size: 29px; font-weight: 700; line-height: 1.2; letter-spacing: -0.03em;">
                      Un nouveau témoignage t’attend.
                    </h1>
                    <p class="c-muted" style="margin: 12px 0 0; color: ${COLORS.muted}; font-family: ${FONT}; font-size: 15px; line-height: 1.6;">
                      Une nouvelle note vient d’être envoyée sur ton portfolio.
                    </p>

                    <table ${TABLE} style="margin-top: 28px;">
                      <tr>
                        <td width="44" valign="middle" style="padding-right: 14px;">
                          <table ${TABLE} width="44">
                            <tr>
                              <td class="bg-brand c-on-brand" align="center" valign="middle" width="44" height="44" bgcolor="${COLORS.brand}" style="width: 44px; height: 44px; border-radius: 50%; background-color: ${COLORS.brand}; color: ${COLORS.onBrand}; font-family: ${FONT}; font-size: 15px; font-weight: 700; line-height: 44px; text-align: center;">
                                ${initials}
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td valign="middle">
                          <p class="c-title" style="margin: 0; color: ${COLORS.title}; font-family: ${FONT}; font-size: 16px; font-weight: 600; line-height: 1.3;">
                            ${name}
                          </p>
                          ${role ? `<p class="c-muted" style="margin: 4px 0 0; color: ${COLORS.muted}; font-family: ${FONT}; font-size: 13px; line-height: 1.4;">${role}</p>` : ''}
                          <p class="c-muted" style="margin: 4px 0 0; color: ${COLORS.muted}; font-family: ${FONT}; font-size: 13px; line-height: 1.4;">
                            Reçu le ${receivedAt}
                          </p>
                        </td>
                      </tr>
                    </table>

                    <table ${TABLE} width="100%" style="margin-top: 26px;">
                      <tr>
                        <td class="bg-panel c-body" bgcolor="${COLORS.panel}" style="padding: 22px 24px; border-radius: 14px; background-color: ${COLORS.panel}; color: ${COLORS.body}; font-family: ${FONT}; font-size: 15px; line-height: 1.7; word-break: break-word; overflow-wrap: anywhere;">
                          ${messageHtml}
                        </td>
                      </tr>
                    </table>

                    <p class="c-muted" style="margin: 16px 0 0; color: ${COLORS.muted}; font-family: ${FONT}; font-size: 12px; line-height: 1.5;">
                      ${attachmentSummary || 'Aucune pièce jointe'}
                    </p>

                    <table ${TABLE} style="margin-top: 28px;">
                      <tr>
                        <td class="bg-brand" bgcolor="${COLORS.brand}" style="border-radius: 12px; background-color: ${COLORS.brand}; mso-padding-alt: 14px 28px;">
                          <a class="c-on-brand" href="${adminUrl}" style="display: inline-block; padding: 14px 28px; border-radius: 12px; color: ${COLORS.onBrand}; font-family: ${FONT}; font-size: 15px; font-weight: 600; line-height: 1;">
                            Ouvrir la modération&nbsp;→
                          </a>
                        </td>
                      </tr>
                    </table>

                    <div class="bg-divider" style="height: 1px; margin-top: 36px; background-color: ${COLORS.divider}; font-size: 1px; line-height: 1px;">&nbsp;</div>
                    <p class="c-muted" style="margin: 20px 0 0; color: ${COLORS.muted}; font-family: ${FONT}; font-size: 13px; line-height: 1.6;">
                      Ce témoignage restera privé jusqu’à sa validation. <a class="c-brand" href="${siteUrl}" style="color: ${COLORS.brand};">remycanal.me</a>
                    </p>
                  </td>
                </tr>
              </table>
              <p class="c-page" style="margin: 24px 0 0; color: ${COLORS.pageText}; font-family: ${FONT}; font-size: 12px; line-height: 1.5; text-align: center;">
                Rémy Canal · Creative Developer &amp; Designer
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = [
    'NOUVEAU TÉMOIGNAGE À MODÉRER',
    '',
    `De : ${input.name}`,
    ...(input.role?.trim() ? [`Poste : ${input.role}`] : []),
    `Reçu le ${receivedAt}`,
    '',
    message || 'Aucun texte : le témoignage contient un dessin.',
    '',
    `Pièces jointes : ${attachmentSummary || 'aucune'}`,
    '',
    `Ouvrir la modération : ${input.adminUrl}`,
  ].join('\n')

  return {
    subject: 'Nouveau témoignage à modérer — Rémy Canal',
    html,
    text,
  }
}
