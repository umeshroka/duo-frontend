// Duo's logo picture, used in the menu bar and the footer. Same picture address
// as the current site.
const LOGO_URL =
  'https://res.cloudinary.com/dyz/image/upload/v1743389492/Logo_Logo_qogfbx.png'

export default function Logo({ className }) {
  return <img src={LOGO_URL} alt="Duo Logo" className={className} />
}
