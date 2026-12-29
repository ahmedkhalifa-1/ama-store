import site from '../data/site.js'
import { whatsappLink } from '../lib/format.js'

export default function Footer() {
  const greet = 'Hi AMA, I saw the drop on your site.'

  return (
    <footer className="foot">
      <div className="wrap foot__in">
        <img className="foot__logo" src="/img/logo-mark.png" alt="AMA" />
        <div className="foot__meta">
          <p>{site.footer.line}</p>
          <p className="foot__note">{site.footer.note}</p>
          <p className="foot__links">
            <a href={whatsappLink(site.brand.whatsapp, greet)} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            {site.brand.instagram ? (
              <a
                href={`https://instagram.com/${site.brand.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            ) : null}
            {site.brand.email ? <a href={`mailto:${site.brand.email}`}>Email</a> : null}
          </p>
        </div>
      </div>
    </footer>
  )
}
