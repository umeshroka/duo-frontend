import Profile from '../../components/Profile'

export const metadata = { title: 'Your Profile | Duo' }

// The profile page. Who is signed in is known only in the visitor's browser, so the
// server sends the heading and components/Profile.jsx fills in the rest there.
export default function ProfilePage() {
  return (
    <div className="max-w-screen-xl mx-auto px-6 pt-24 pb-16">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Your Profile</h1>
        <Profile />
      </div>
    </div>
  )
}
