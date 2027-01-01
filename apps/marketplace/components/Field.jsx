// A label with its box. Everything but the label goes straight to the <input>.
export default function Field({ label, ...input }) {
  return (
    <>
      <label htmlFor={input.name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={input.name}
        className="w-full p-2 border border-gray-300 focus:border-black focus:outline-none"
        {...input}
      />
    </>
  )
}
