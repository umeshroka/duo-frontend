// A white box in the middle of a darkened page, with a title and a × to close it.
// wide = the slightly bigger box that the enquiry forms use.
export default function Window({ title, onClose, wide = false, children }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[90vh] overflow-y-auto bg-white p-5 ${
          wide ? 'w-[95%] max-w-[600px]' : 'w-[90%] max-w-[500px]'
        }`}
      >
        <div className={wide ? 'p-8' : 'p-6 max-w-md w-full bg-white'}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-black">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-black hover:text-[var(--color-green)] transition-colors"
              aria-label="Close"
            >
              ×
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
