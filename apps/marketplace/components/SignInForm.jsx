import AccountForm from './AccountForm'
import Field from './Field'

// The sign-in form. onDone is called once the visitor is signed in; onSwitch when
// they ask for the sign-up form instead.
export default function SignInForm({ onDone, onSwitch }) {
  return (
    <AccountForm
      path="/auth/sign-in"
      failure="Failed to sign in. Please try again."
      button="Sign In"
      sendingButton="Signing In..."
      question="Don't have an account?"
      otherForm="Sign Up"
      onSwitch={onSwitch}
      onDone={onDone}
    >
      <div className="mb-4">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="mb-6">
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
    </AccountForm>
  )
}
