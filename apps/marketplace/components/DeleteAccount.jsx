import { useState } from 'react'

// The bottom part of the profile page. Deleting takes two clicks: "Delete Account"
// only asks "Are you sure?", and onDelete is called after "Yes, Delete My Account".
// busy is 'saving' or 'deleting' while the page waits for the API, otherwise null.
export default function DeleteAccount({ busy, onDelete }) {
  const [asking, setAsking] = useState(false)

  return (
    <div className="mt-12 pt-6 border-t border-gray-200">
      <h2 className="text-xl font-bold mb-4">Delete Account</h2>
      <p className="text-gray-600 mb-4">
        Permanently delete your account and all associated data. This action cannot be
        undone.
      </p>

      {!asking ? (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="p-3 border border-red-600 text-red-600 hover:bg-red-50 transition-colors"
        >
          Delete Account
        </button>
      ) : (
        <div className="bg-red-50 p-4 border border-red-200">
          <p className="text-red-700 mb-4">
            Are you sure you want to delete your account? This action cannot be undone.
          </p>
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onDelete}
              disabled={busy !== null}
              className="p-3 bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              {busy === 'deleting' ? 'Processing...' : 'Yes, Delete My Account'}
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="p-3 border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
