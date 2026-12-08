"use client";

import { Calculator, CheckCircle2, Info, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import type { Vehicle } from "@/lib/types";
import {
  calculateEMI,
  ENQUIRY_CITIES,
  formatINR,
  isValidIndianMobile,
} from "@/lib/validators";

export function EmiCalculator({
  vehicles,
  defaultVehiclePrice = 1369000,
  defaultVehicleName = "Mahindra Scorpio N",
  showApplyForm = true,
}: {
  vehicles?: Vehicle[];
  defaultVehiclePrice?: number;
  defaultVehicleName?: string;
  showApplyForm?: boolean;
}) {
  const [selectedVehicle, setSelectedVehicle] = useState(defaultVehicleName);
  const [vehiclePrice, setVehiclePrice] = useState(defaultVehiclePrice);
  const [downPayment, setDownPayment] = useState(
    Math.round(defaultVehiclePrice * 0.2)
  );
  const [interestRate, setInterestRate] = useState(9.1);
  const [tenureMonths, setTenureMonths] = useState(60);

  // Finance application form state
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Anantapur");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const safeDownPayment = Math.min(Math.max(0, downPayment), vehiclePrice);
  const loanAmount = Math.max(0, vehiclePrice - safeDownPayment);

  const { emi, totalInterest, totalPayable } = useMemo(
    () => calculateEMI(loanAmount, interestRate, tenureMonths),
    [loanAmount, interestRate, tenureMonths]
  );

  function handleVehiclePick(name: string) {
    setSelectedVehicle(name);
    const v = vehicles?.find((item) => item.name === name);
    if (v && v.startingPrice > 0) {
      setVehiclePrice(v.startingPrice);
      setDownPayment(Math.round(v.startingPrice * 0.2));
    }
  }

  async function handleFinanceSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isValidIndianMobile(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType: "Finance",
          fullName,
          mobile,
          email,
          vehicleName: selectedVehicle,
          loanAmount,
          tenureMonths,
          downPayment: safeDownPayment,
          city,
          message:
            message ||
            `Finance request at ${interestRate}% for ${tenureMonths} months (Est. EMI ${formatINR(
              emi
            )}/mo).`,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to submit finance enquiry.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting finance enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  const principalPercent =
    totalPayable > 0 ? Math.round((loanAmount / totalPayable) * 100) : 100;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Interactive Sliders & Breakdown */}
      <div
        className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-xs ${
          showApplyForm ? "lg:col-span-7" : "lg:col-span-12"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E31837]/10 text-[#E31837]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-bold text-[#0B192C]">
              Interactive Finance & EMI Calculator
            </h3>
            <p className="text-xs text-slate-500">
              Adjust price, down payment, interest rate, and tenure for instant calculation
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {vehicles && vehicles.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Select Mahindra Vehicle (Optional Quick Fill)
              </label>
              <select
                value={selectedVehicle}
                onChange={(e) => handleVehiclePick(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B192C] focus:border-[#E31837] focus:outline-none"
              >
                {vehicles.map((v) => (
                  <option key={v.slug} value={v.name}>
                    {v.name} — {v.priceDisplay}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Vehicle Price */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <label className="font-semibold text-slate-700">Vehicle Price</label>
              <span className="font-heading font-bold text-[#0B192C]">
                {formatINR(vehiclePrice)}
              </span>
            </div>
            <input
              type="range"
              min={500000}
              max={4000000}
              step={10000}
              value={vehiclePrice}
              onChange={(e) => {
                const nextPrice = Number(e.target.value);
                setVehiclePrice(nextPrice);
                if (downPayment > nextPrice) {
                  setDownPayment(Math.round(nextPrice * 0.2));
                }
              }}
              className="mt-2 w-full accent-[#E31837]"
            />
          </div>

          {/* Down Payment */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <label className="font-semibold text-slate-700">Down Payment</label>
              <span className="font-heading font-bold text-[#0B192C]">
                {formatINR(safeDownPayment)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, vehiclePrice - 100000)}
              step={10000}
              value={safeDownPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="mt-2 w-full accent-[#E31837]"
            />
          </div>

          {/* Interest Rate & Tenure */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label className="font-semibold text-slate-700">
                  Interest Rate (p.a.)
                </label>
                <span className="font-heading font-bold text-[#0B192C]">
                  {interestRate.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={6.5}
                max={16}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="mt-2 w-full accent-[#E31837]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label className="font-semibold text-slate-700">Loan Tenure</label>
                <span className="font-heading font-bold text-[#0B192C]">
                  {tenureMonths} Months ({(tenureMonths / 12).toFixed(1)} Yrs)
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={84}
                step={6}
                value={tenureMonths}
                onChange={(e) => setTenureMonths(Number(e.target.value))}
                className="mt-2 w-full accent-[#E31837]"
              />
            </div>
          </div>
        </div>

        {/* Summary Output */}
        <div className="mt-6 rounded-xl bg-[#0B192C] p-5 text-white">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Estimated Monthly EMI
              </div>
              <div className="mt-1 font-heading text-2xl font-bold text-[#E31837]">
                {formatINR(emi)}
                <span className="text-xs font-normal text-slate-300">/mo</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Loan Amount
              </div>
              <div className="mt-1 font-heading text-lg font-bold">
                {formatINR(loanAmount)}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Total Interest
              </div>
              <div className="mt-1 font-heading text-lg font-bold">
                {formatINR(totalInterest)}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-300">
                Total Payable
              </div>
              <div className="mt-1 font-heading text-lg font-bold">
                {formatINR(totalPayable)}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#E31837] transition-all"
                style={{ width: `${principalPercent}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-300">
              <span>Principal ({principalPercent}%)</span>
              <span>Interest ({100 - principalPercent}%)</span>
            </div>
          </div>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>
            Disclaimer: Calculated EMI amounts are indicative only and subject to lender
            approval, processing fees, and final on-road pricing.
          </span>
        </p>
      </div>

      {/* Apply for Finance Form */}
      {showApplyForm && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
          <h3 className="font-heading text-lg font-bold text-[#0B192C]">
            Apply for Finance
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Get personalized bank & NBFC loan options through MGB Mobiles Anantapur.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h4 className="mt-2 text-base font-semibold text-[#0B192C]">
                Finance Application Received
              </h4>
              <p className="mt-1 text-xs text-slate-600">
                Our finance specialist will call you to discuss loan eligibility for{" "}
                <span className="font-semibold">{selectedVehicle}</span>.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B192C]"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleFinanceSubmit} className="mt-4 space-y-3.5">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div className="rounded-lg bg-white p-3 text-xs border border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-500">Selected Model:</span>
                  <span className="font-semibold text-[#0B192C]">{selectedVehicle}</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-slate-500">Loan / Tenure:</span>
                  <span className="font-semibold text-[#0B192C]">
                    {formatINR(loanAmount)} • {tenureMonths}m
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit Indian mobile"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#E31837] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    City / Town
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
                  >
                    {ENQUIRY_CITIES.map((cityOption) => (
                      <option key={cityOption} value={cityOption}>
                        {cityOption}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Employment / Notes
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Salaried / Self-employed / Fleet owner..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#E31837] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E31837] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C0122D] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Apply for Finance Assistance
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
