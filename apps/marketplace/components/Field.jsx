// A label with its box. Everything but the label goes straight to the <input>, or to
// a <textarea> (a box for several lines) when as="textarea", or to a <select> (a list
// to choose from, with its <option>s inside) when as="select".
export default function Field({ label, as: Box = 'input', ...input }) {
  return (
    <>
      <label htmlFor={input.name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <Box
        id={input.name}
        className="w-full p-2 border border-gray-300 focus:border-black focus:outline-none"
        {...input}
      />
    </>
  )
}
