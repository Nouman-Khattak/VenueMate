"use client";

import { AdminUser } from "@/types";
import { useState } from "react";
import { updateOwnerProfileAction } from "@/lib/actions/admin";
import { User, Phone, Building2, MapPin, FileText } from "lucide-react";

interface OwnerProfileFormProps {
  user: AdminUser;
}

export function OwnerProfileForm({ user }: OwnerProfileFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(false);

      const formData = new FormData(e.currentTarget);
      await updateOwnerProfileAction(formData);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-500/30">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-500/30">
          <p className="text-sm font-semibold text-green-700 dark:text-green-400">Profile updated successfully!</p>
        </div>
      )}

      {/* Full Name */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <User size={16} className="text-emerald-600 dark:text-emerald-400" />
          Full Name *
        </label>
        <input
          type="text"
          name="fullName"
          defaultValue={user.fullName}
          placeholder="Enter your full name"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
          required
          minLength={2}
        />
      </div>

      {/* Phone Number */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <Phone size={16} className="text-emerald-600 dark:text-emerald-400" />
          Phone Number *
        </label>
        <input
          type="tel"
          name="phoneNumber"
          defaultValue={user.phoneNumber || ""}
          placeholder="Enter your phone number (e.g., +92 300 1234567)"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
          required
          minLength={10}
        />
      </div>

      {/* Business Name */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <Building2 size={16} className="text-emerald-600 dark:text-emerald-400" />
          Business Name *
        </label>
        <input
          type="text"
          name="businessName"
          defaultValue={user.businessName || ""}
          placeholder="Enter your business name"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
          required
          minLength={2}
        />
      </div>

      {/* City */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <MapPin size={16} className="text-emerald-600 dark:text-emerald-400" />
          City
        </label>
        <input
          type="text"
          name="city"
          defaultValue={user.city || ""}
          placeholder="Enter your city"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
        />
      </div>

      {/* Business Address */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <MapPin size={16} className="text-emerald-600 dark:text-emerald-400" />
          Business Address
        </label>
        <textarea
          name="businessAddress"
          defaultValue={user.businessAddress || ""}
          placeholder="Enter your business address"
          rows={3}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 resize-none"
        />
      </div>

      {/* Company Registration */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
          <FileText size={16} className="text-emerald-600 dark:text-emerald-400" />
          Company Registration Number
        </label>
        <input
          type="text"
          name="companyRegistration"
          defaultValue={user.companyRegistration || ""}
          placeholder="Enter company registration number (optional)"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold transition-colors duration-200"
      >
        {isLoading ? "Saving..." : "Save Profile"}
      </button>

      {/* Help Text */}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Fields marked with * are required. Your information will be securely stored and used for business identification and communication purposes.
      </p>
    </form>
  );
}
