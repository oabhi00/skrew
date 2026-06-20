import React from "react";

export default function ContactUsForm({
  onSubmit,
  loading,
  success,
  error,
  formData,
  onChange,
  className,
}) {
  const messageLength = formData.message.length;
  const isEmailFilled = formData.email.trim().length > 0;
  const isMessageLongEnough = messageLength >= 30;
  const isMessageTooLong = messageLength > 2000;
  const isDisabled =
    loading || !isEmailFilled || !isMessageLongEnough || isMessageTooLong;

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-8 w-full">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Thank you for your submission!
        </h2>
        <p className="text-gray-600 mb-6">We'll get back to you soon.</p>
        <button
          type="button"
          onClick={() => (window.location.href = window.location.pathname.startsWith("/skrew") ? "/skrew" : "/")}
          className="w-full py-3 px-6 rounded-xl text-white font-medium text-lg bg-blue-600 hover:bg-blue-700 transition-colors duration-200 shadow-lg cursor-pointer"
        >
          Back to Skrew Home
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`space-y-6 w-full ${className || ""}`}>
      <div className="w-full">
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          value={formData.name}
          onChange={onChange}
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors placeholder:text-gray-400 text-gray-900"
          placeholder="Your name"
        />
      </div>
      <div className="w-full">
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          required
          value={formData.email}
          onChange={onChange}
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors placeholder:text-gray-400 text-gray-900"
          placeholder="your@email.com"
        />
      </div>
      <div className="w-full">
        <label
          htmlFor="message"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          value={formData.message}
          onChange={onChange}
          rows={4}
          maxLength={2000}
          className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors resize-none placeholder:text-gray-400 text-gray-900"
          placeholder="Tell us about your inventory management needs..."
        />
        <div className="flex justify-between mt-1 text-xs text-gray-500">
          <span>
            {messageLength < 30
              ? `${30 - messageLength} more characters required`
              : "Minimum reached"}
          </span>
          <span className={isMessageTooLong ? "text-red-500" : ""}>
            {messageLength}/2000
          </span>
        </div>
      </div>
      {error && (
        <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg w-full">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={isDisabled}
        className="w-full py-4 px-6 rounded-xl text-white font-medium text-lg bg-blue-600 hover:bg-blue-700 transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg cursor-pointer"
      >
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
