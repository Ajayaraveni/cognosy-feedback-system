"use client";

import { useState } from "react";

export default function Home() {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: any) {
    e.preventDefault();

    setLoading(true);

    const formData = {
      client_id: "cognosy-ai",
      customer_name: e.target.customer_name.value,
      customer_phone: e.target.customer_phone.value,
      customer_area: e.target.customer_area.value,
      
    };

    try {
      await fetch(
        process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL!,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      alert("Customer added successfully");

      e.target.reset();
    } catch (error) {
      alert("Something went wrong");
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center mb-8 text-blue-600">
          Cognosy AI Feedback System
        </h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <input
            name="customer_name"
            placeholder="Customer Name"
            required
            className="w-full border p-4 rounded-xl"
          />

          <input
            name="customer_phone"
            placeholder="Phone Number"
            required
            className="w-full border p-4 rounded-xl"
          />

          <input
            name="customer_area"
            placeholder="Area / Location"
            required
            className="w-full border p-4 rounded-xl"
          />

    

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-4 rounded-xl font-semibold"
          >
            {loading ? "Submitting..." : "Submit Customer"}
          </button>
        </form>
      </div>
    </div>
  );
}