import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { apiFetch } from "../api/fetcher";
import { useNavigate } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

/* ---------------- config ---------------- */
const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

/* ---------------- AY options ---------------- */
const getAssessmentYears = (count = 6) => {
  const now = new Date();
  const currentAyEnd =
    now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
  return Array.from({ length: count }, (_, i) => {
    const end = currentAyEnd - i;
    const start = end - 1;
    return {
      value: `${start}-${String(end).slice(-2)}`,
      label: `${start} – ${end}`,
    };
  });
};
const AY_OPTIONS = getAssessmentYears();

/* ---------------- initial form state ---------------- */
const initial = {
  assessmentYear: AY_OPTIONS[0].value,
  ageBand: "below60",
  grossSalary: "",
  otherIncome: "",
  interestIncome: "",
  rentalIncome: "",
  selfOccupiedInterest: "",
  letoutInterest: "",
  d80C: "",
  d80CCD1B: "",
  d80D: "",
  d80G: "",
  d80E: "",
  d80TTA_TTB: "",
  hraBasic: "",
  hraDA: "",
  hraReceived: "",
  rentPaid: "",
  isMetro: "yes",
};

/* ---------------- helpers ---------------- */
const safeParseFloat = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? null : parsed;
};

const bandToAge = (band) =>
  band === "senior" ? 65 : band === "supersenior" ? 82 : 30;

/* ---------------- small field row ---------------- */
const Row = ({ label, name, value, onChange, error, placeholder = "0" }) => (
  <div className="flex flex-col gap-1">
    <Label className="text-slate-700">{label}</Label>
    <Input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(name, e.target.value)}
      className="h-10 rounded-md border px-3"
    />
    {error && <p className="text-red-500 text-xs">{error}</p>}
  </div>
);

export default function TaxCalculator({navigate}) {
  // const navigate=useNavigate();

  const [f, setF] = useState(initial);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [apiResult, setApiResult] = useState(null);

  const onChange = (k, v) => {
    setF((s) => ({ ...s, [k]: v }));
    setShowResults(false);

    // validate on change
    const msg = validateField(k, v);
    setErrors((prev) => ({ ...prev, [k]: msg }));
  };

  /* ---------------- validation ---------------- */
const validateField = (name, value) => {
  let msg = "";

  const numericFields = [
    "grossSalary",
    "otherIncome",
    "interestIncome",
    "rentalIncome",
    "selfOccupiedInterest",
    "letoutInterest",
    "d80C",
    "d80CCD1B",
    "d80D",
    "d80G",
    "d80E",
    "d80TTA_TTB",
    "hraBasic",
    "hraDA",
    "hraReceived",
    "rentPaid",
  ];

  // Required check for Gross Salary
  if (name === "grossSalary") {
    if (!value || value.trim() === "") {
      return "Gross salary is required";
    }
    if (!/^\d*\.?\d*$/.test(value)) {
      return "Gross salary must be a valid number";
    }
  }

  // Numeric-only check for other fields
  if (numericFields.includes(name) && name !== "grossSalary") {
    if (value && !/^\d*\.?\d*$/.test(value)) {
      msg = "Only numbers allowed";
    }
  }

  return msg;
};

const validateForm = () => {
  const newErrors = {};
  Object.keys(f).forEach((field) => {
    const msg = validateField(field, f[field]);
    if (msg) newErrors[field] = msg;
  });
  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};



  /* ---------------- API call ---------------- */
  const handleCalculate = async () => {
    setBanner("");
    setShowResults(false);

    if (!validateForm()) {
      setBanner("Please correct errors before calculating.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        incomeDetails: {
          grossSalaryIncome: safeParseFloat(f.grossSalary),
          annualIncomeFromOtherSources: safeParseFloat(f.otherIncome),
          annualIncomeFromInterest: safeParseFloat(f.interestIncome),
          annualIncomeFromLetOutHouseProperty: safeParseFloat(f.rentalIncome),
          annualInterestPaidOnHomeLoanSelfOccupied: safeParseFloat(
            f.selfOccupiedInterest
          ),
          annualInterestPaidOnHomeLoanLetOut: safeParseFloat(f.letoutInterest),
          hraReceivedPerAnnum: safeParseFloat(f.hraReceived),
          totalRentPaidPerAnnum: safeParseFloat(f.rentPaid),
          basicSalaryReceivedPerAnnum: safeParseFloat(f.hraBasic),
          dearnessAllowanceReceivedPerAnnum: safeParseFloat(f.hraDA),
          metroCity: f.isMetro,
          age: bandToAge(f.ageBand),
        },
        deductionsDetails: {
          basicDeductions80C: safeParseFloat(f.d80C),
          npsContribution80CCD: safeParseFloat(f.d80CCD1B),
          medicalInsurance80D: safeParseFloat(f.d80D),
          donations80G: safeParseFloat(f.d80G),
          interestOnEducationalLoan80E: safeParseFloat(f.d80E),
          interestFromSavings80TTA: safeParseFloat(f.d80TTA_TTB),
        },
      };

      const res = await apiFetch(`/calculateTax`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} ${res.statusText}: ${text}`);
      }

      const data = await res.json();
      setApiResult(data);
      setShowResults(true);
    } catch (err) {
      console.error(err);
      setBanner(
        "Could not calculate tax. " +
          (err?.message ?? "Please check server logs / network tab.")
      );
    } finally {
      setLoading(false);
    }
  };

  const fmtINR = (n) =>
    (Number(n) || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  return (
    <div className="mx-auto max-w-5xl p-6 text-left">
      <button
        className="flex items-center text-gray-600 hover:text-purple-600 mb-4 text-sm font-medium"
        onClick={() => (navigate("dashboard"))}
      >
        ← Back to Dashboard
      </button>

      <h1 className="mb-1 text-3xl font-bold">Income Tax Calculator</h1>

      {banner && (
        <div className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {banner}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Card>
          <div className="p-5">
            {/* Assessment Year */}
            <div className="mb-4">
              <Label className="text-xs uppercase tracking-wide text-slate-500">
                Assessment year
              </Label>
              <Input
                readOnly
                value={AY_OPTIONS[0].label}
                className="mt-1 h-10 w-full bg-muted/50"
              />
            </div>

            {/* Age */}
            <div className="mb-6">
              <Label className="text-xs uppercase tracking-wide text-slate-500">
                Age category
              </Label>
              <Select
                value={f.ageBand}
                onValueChange={(v) => onChange("ageBand", v)}
              >
                <SelectTrigger className="mt-1 h-10 w-full">
                  <SelectValue placeholder="Select age category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="below60">Below 60</SelectItem>
                  <SelectItem value="senior">Senior (60–79)</SelectItem>
                  <SelectItem value="supersenior">Super Senior (80+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Income Section */}
            <Accordion type="single" collapsible defaultValue="income" className="mb-4">
              <AccordionItem value="income">
                <AccordionTrigger className="py-3 font-semibold text-left">Income</AccordionTrigger>
                <AccordionContent className="pb-4 pt-0">
                  <div className="grid grid-cols-2 gap-4">
                    <Row label="Gross salary income" name="grossSalary" value={f.grossSalary} onChange={onChange} error={errors.grossSalary} />
                    <Row label="Annual income from other sources" name="otherIncome" value={f.otherIncome} onChange={onChange} error={errors.otherIncome} />
                    <Row label="Annual income from interest" name="interestIncome" value={f.interestIncome} onChange={onChange} error={errors.interestIncome} />
                    <Row label="Annual income from let-out house property" name="rentalIncome" value={f.rentalIncome} onChange={onChange} error={errors.rentalIncome} />
                    <Row label="Annual interest paid on home loan (self-occupied)" name="selfOccupiedInterest" value={f.selfOccupiedInterest} onChange={onChange} error={errors.selfOccupiedInterest} />
                    <Row label="Annual interest paid on home loan (let-out)" name="letoutInterest" value={f.letoutInterest} onChange={onChange} error={errors.letoutInterest} />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Deductions */}
            <Accordion type="single" collapsible defaultValue="deductions" className="mb-4">
              <AccordionItem value="deductions">
                <AccordionTrigger className="py-3 font-semibold text-left">Deductions (Old Regime)</AccordionTrigger>
                <AccordionContent className="pb-4 pt-0">
                  <div className="grid grid-cols-2 gap-4">
                    <Row label="Basic deductions u/s 80C" name="d80C" value={f.d80C} onChange={onChange} error={errors.d80C} />
                    <Row label="Contribution to NPS u/s 80CCD(1B)" name="d80CCD1B" value={f.d80CCD1B} onChange={onChange} error={errors.d80CCD1B} />
                    <Row label="Medical Insurance Premium u/s 80D" name="d80D" value={f.d80D} onChange={onChange} error={errors.d80D} />
                    <Row label="Donation to charity u/s 80G" name="d80G" value={f.d80G} onChange={onChange} error={errors.d80G} />
                    <Row label="Interest on Educational Loan u/s 80E" name="d80E" value={f.d80E} onChange={onChange} error={errors.d80E} />
                    <Row label="Interest on deposits in savings account u/s 80TTA/TTB" name="d80TTA_TTB" value={f.d80TTA_TTB} onChange={onChange} error={errors.d80TTA_TTB} />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* HRA */}
            <Accordion type="single" collapsible defaultValue="hra" className="mb-4">
              <AccordionItem value="hra">
                <AccordionTrigger className="py-3 font-semibold text-left">HRA Exemption (Old Regime)</AccordionTrigger>
                <AccordionContent className="pb-4 pt-0">
                  <div className="grid grid-cols-2 gap-4">
                    <Row label="Basic salary received per annum" name="hraBasic" value={f.hraBasic} onChange={onChange} error={errors.hraBasic} />
                    <Row label="Dearness allowance (DA)" name="hraDA" value={f.hraDA} onChange={onChange} error={errors.hraDA} />
                    <Row label="HRA received per annum" name="hraReceived" value={f.hraReceived} onChange={onChange} error={errors.hraReceived} />
                    <Row label="Total rent paid per annum" name="rentPaid" value={f.rentPaid} onChange={onChange} error={errors.rentPaid} />
                  </div>
                  <div className="mt-2 flex items-center justify-between w-full">
                    <span>Do you live in a metro city?</span>
                    <Select value={f.isMetro} onValueChange={(v) => onChange("isMetro", v)}>
                      <SelectTrigger className="h-10 w-32">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </Card>

        <div className="mt-2 flex flex-wrap justify-center items-center gap-2 md:justify-start">
          <Button onClick={handleCalculate} disabled={loading}>
            {loading ? "Calculating..." : "Calculate"}
          </Button>
        </div>

        {showResults && apiResult && (
          <Card>
            <div className="flex h-full flex-col p-5">
              <div className="mb-4 text-lg font-semibold">Results</div>

              <div className="mb-3 rounded-md border p-3">
                <div className="mb-1 font-medium">Old Regime</div>
                <div className="mt-1 text-xl font-bold">
                  Total tax: {fmtINR(apiResult.oldRegimeTax)}
                </div>
              </div>

              <div className="mb-4 rounded-md border p-3">
                <div className="mb-1 font-medium">New Regime</div>
                <div className="mt-1 text-xl font-bold">
                  Total tax: {fmtINR(apiResult.newRegimeTax)}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
