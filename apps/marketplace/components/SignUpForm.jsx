import AccountForm from './AccountForm'
import Field from './Field'

// The "Create Account" form. Only the email and password must be filled in. The API
// signs a new visitor in straight away, so onDone is called once they are signed in;
// onSwitch is called when they ask for the sign-in form instead.
export default function SignUpForm({ onDone, onSwitch }) {
  return (
    <AccountForm
      path="/auth/sign-up"
      failure="Failed to create account. Please try again."
      button="Sign Up"
      sendingButton="Creating Account..."
      question="Already have an account?"
      otherForm="Sign In"
      onSwitch={onSwitch}
      onDone={onDone}
    >
      <div className="mb-4">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="mb-4">
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Field label="First Name" name="firstName" type="text" autoComplete="given-name" />
        </div>
        <div>
          <Field label="Last Name" name="lastName" type="text" autoComplete="family-name" />
        </div>
      </div>
      <div className="mb-6">
        <Field label="Phone Number" name="phoneNumber" type="tel" autoComplete="tel" />
      </div>
    </AccountForm>
  )
}
