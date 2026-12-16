"use client";

import React from "react";
import toast, { Toaster } from "react-hot-toast";

const NewGroup = () => {
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_URL}/new-groups`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );

      if (res.ok) {
        toast.success("Group created successfully!");
        form.reset();
      } else {
        toast.error("Something went wrong!");
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to create group!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Toaster position="top-center" />

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center text-gray-800">
          Create New Group
        </h2>

        {/* Name */}
        <div>
          <label className="block mb-1 font-medium">Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            required
            className="w-full border rounded-lg p-2 outline-none focus:border-blue-500"
          />
        </div>

        {/* Blood Group */}
        <div>
          <label className="block mb-1 font-medium">Blood Group</label>
          <input
            type="text"
            name="bloodGroup"
            placeholder="Example: A+"
            required
            className="w-full border rounded-lg p-2 outline-none focus:border-blue-500"
          />
        </div>

        {/* Village Name */}
        <div>
          <label className="block mb-1 font-medium">Village Name</label>
          <input
            type="text"
            name="villageName"
            placeholder="Enter your village name"
            required
            className="w-full border rounded-lg p-2 outline-none focus:border-blue-500"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block mb-1 font-medium">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
            className="w-full border rounded-lg p-2 outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Create Group
        </button>
      </form>
    </div>
  );
};

export default NewGroup;
