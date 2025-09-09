// // === ViewAllReminders.jsx ===
// import { useMemo, useState } from "react";
// import { Card } from "./ui/card";
// import { Button } from "./ui/button";
// import { Link, NavLink } from "react-router-dom";
// import {
//   ArrowLeft,
//   Edit,
//   CalendarDays,
//   IndianRupee,
// } from "lucide-react";

// /* ---------------- helpers ---------------- */
// const rupee = (n) =>
//   (Number(n) || 0).toLocaleString("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 0,
//   });

// const fmtDate = (d) =>
//   new Date(d).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });

// const StatusChip = ({ value }) => {
//   const styles =
//     {
//       PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
//       OVERDUE: "bg-rose-50 text-rose-700 ring-rose-200",
//       PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200",
//     }[value] || "bg-slate-50 text-slate-700 ring-slate-200";

//   return (
//     <span
//       className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles}`}
//     >
//       {value}
//     </span>
//   );
// };

// const StageBadge = ({ value }) => {
//   const styles =
//     {
//       D30: "bg-indigo-50 text-indigo-700 ring-indigo-200",
//       D7: "bg-violet-50 text-violet-700 ring-violet-200",
//       DUE: "bg-rose-50 text-rose-700 ring-rose-200",
//       NONE: "bg-slate-50 text-slate-600 ring-slate-200",
//     }[value] || "bg-slate-50 text-slate-600 ring-slate-200";

//   return (
//     <span
//       className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] ring-1 ${styles}`}
//     >
//       {value}
//     </span>
//   );
// };

// /* ---------------- constants ---------------- */
// // Hardcoded government tax account (destination)
// const TAX_ACCOUNT = {
//   accountNumber: "111122223333",          // <<< change if needed
//   ifscCode: "SBIN0001234",                // <<< change if needed
//   beneficiaryName: "Govt Tax Account",
//   bankName: "Income Tax Dept",
// };

// export default function ViewAllReminders({ userId, navigate, row }) {
//   const [rows] = useState(row || []);

//   // filters
//   const [status, setStatus] = useState("ALL");
//   const [q, setQ] = useState("");
//   const [sort, setSort] = useState("dueAsc");

//   // derived
//   const filtered = useMemo(() => {
//     let r = [...rows];
//     if (status !== "ALL") r = r.filter((x) => x.status === status);

//     if (q) {
//       const qq = q.toLowerCase();
//       r = r.filter(
//         (x) =>
//           String(x.quarterId).includes(qq) ||
//           (x.status || "").toLowerCase().includes(qq) ||
//           (x.nextStage || "").toLowerCase().includes(qq)
//       );
//     }

//     r.sort((a, b) => {
//       if (sort === "dueAsc")
//         return new Date(a.quarterDueDate) - new Date(b.quarterDueDate);
//       if (sort === "dueDesc")
//         return new Date(b.quarterDueDate) - new Date(a.quarterDueDate);
//       if (sort === "amountDesc")
//         return Number(b.quarterAmount) - Number(a.quarterAmount);
//       return 0;
//     });
//     return r;
//   }, [rows, status, q, sort]);

//   const counts = useMemo(
//     () => ({
//       ALL: rows.length,
//       PENDING: rows.filter((x) => x.status === "PENDING").length,
//       OVERDUE: rows.filter((x) => x.status === "OVERDUE").length,
//       PAID: rows.filter((x) => x.status === "PAID").length,
//     }),
//     [rows]
//   );

//   const { outstandingTotal, nextDue } = useMemo(() => {
//     const open = rows.filter((x) => x.status !== "PAID");
//     const q4 = rows.find((x) => x.quarterId === 4);
//     const total = q4 ? Number(q4.quarterAmount || 0) : 0;
//     const soonest = open
//       .map((x) => new Date(x.quarterDueDate))
//       .sort((a, b) => a - b)[0];
//     return { outstandingTotal: total, nextDue: soonest || null };
//   }, [rows]);

//   const today = new Date();

//   const buildPaymentNote = (uid, quarterId) => {
//     const ts = Date.now().toString(36);
//     return `${uid}-Q${quarterId}-${ts}`;
//   };

//   const handlePayNow = (rem) => {
//     const prefill = {
//       accountNumber: TAX_ACCOUNT.accountNumber,
//       ifscCode: TAX_ACCOUNT.ifscCode,
//       beneficiaryName: TAX_ACCOUNT.beneficiaryName,
//       bankName: TAX_ACCOUNT.bankName,
//       amount: Number(rem.quarterAmount || 0),
//       note: buildPaymentNote(userId, rem.quarterId), // hidden note
//       // senderAccountId can be prefilled if you want: senderAccountId: "XXXX",
//       addedAt: new Date().toISOString(), // optional: for cool-off logic
//     };

   
//     navigate("/paymentgateway", { state: { prefill } });
//   };

//   /* ---------------- UI ---------------- */
//   return (
//     <div className="mx-auto max-w-5xl p-6 text-left">
//       {/* Header */}
//       <div className="mb-4 flex items-center gap-2">
//         <button
//           className="text-sm text-slate-600 hover:text-purple-600"
//           onClick={() => navigate("/dashboard")}
//         >
//           <span className="inline-flex items-center gap-1">
//             <ArrowLeft className="h-4 w-4" /> Back to Dashboard
//           </span>
//         </button>
//       </div>

//       {/* Quick stats */}
//       <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
//         <Card>
//           <div className="flex items-center gap-3 p-4">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
//               <CalendarDays className="h-5 w-5 text-indigo-600" />
//             </div>
//             <div>
//               <div className="text-sm text-slate-500">Next due</div>
//               <div className="text-base font-semibold">
//                 {nextDue ? fmtDate(nextDue) : "—"}
//               </div>
//             </div>
//           </div>
//         </Card>

//         <Card>
//           <div className="flex items-center gap-3 p-4">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100">
//               <IndianRupee className="h-5 w-5 text-emerald-600" />
//             </div>
//             <div>
//               <div className="text-sm text-slate-500">Outstanding total</div>
//               <div className="text-base font-semibold">
//                 {rupee(outstandingTotal)}
//               </div>
//             </div>
//           </div>
//         </Card>
//       </div>

//       {/* Content */}
//       <Card>
//         <div className="divide-y">
//           {rows.length === 0 && (
//             <div className="p-6 text-slate-500">No reminders to show.</div>
//           )}

//           {filtered.map((r) => {
//             const dueDate = new Date(r.quarterDueDate);
//             const isOverdue = today > dueDate && r.status !== "PAID";

//             return (
//               <div
//                 key={`${r.quarterId}-${r.quarterDueDate}`}
//                 className={`flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
//                   isOverdue ? "bg-red-50" : ""
//                 }`}
//               >
//                 {/* left - title */}
//                 <div className="min-w-[140px]">
//                   <div className="text-base font-semibold">
//                     Q{r.quarterId} <span className="text-slate-500">•</span>{" "}
//                     Advance Tax
//                   </div>
//                   <div className="mt-1 text-sm text-slate-600">
//                     Due:{" "}
//                     <b className={isOverdue ? "text-red-600" : ""}>
//                       {fmtDate(r.quarterDueDate)}
//                     </b>{" "}
//                     <span className="mx-1">•</span>
//                     {rupee(r.quarterAmount)} <span className="mx-1">•</span>
//                     <StatusChip value={r.status} />{" "}
//                     <span className="mx-1">•</span>
//                     <StageBadge value={r.nextStage} />
//                   </div>
//                 </div>

//                 {/* right - actions */}
//                 <div className="flex w-full items-center gap-2 sm:w-auto">
//                   {r.status !== "PAID" ? (
// <Link to="/paymentgateway">Go to Payment</Link>
//                   ) : (
//                     <Button
//                       variant="secondary"
//                       className="whitespace-nowrap"
//                       disabled
//                     >
//                       Paid
//                     </Button>
//                   )}

//                   <Button
//                     variant="ghost"
//                     className="ml-auto sm:ml-0"
//                     onClick={() => alert("Edit flow TBD")}
//                     title="Edit"
//                   >
//                     <Edit className="h-4 w-4 text-slate-600" />
//                   </Button>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </Card>
//     </div>
//   );
// }
// === ViewAllReminders.jsx ===
import { useMemo, useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft, Edit, CalendarDays, IndianRupee, Ambulance } from "lucide-react";

/* ---------------- helpers ---------------- */
const rupee = (n) =>
  (Number(n) || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const StatusChip = ({ value }) => {
  const styles =
    {
      PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
      OVERDUE: "bg-rose-50 text-rose-700 ring-rose-200",
      PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    }[value] || "bg-slate-50 text-slate-700 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${styles}`}
    >
      {value}
    </span>
  );
};

const StageBadge = ({ value }) => {
  const styles =
    {
      D30: "bg-indigo-50 text-indigo-700 ring-indigo-200",
      D7: "bg-violet-50 text-violet-700 ring-violet-200",
      DUE: "bg-rose-50 text-rose-700 ring-rose-200",
      NONE: "bg-slate-50 text-slate-600 ring-slate-200",
    }[value] || "bg-slate-50 text-slate-600 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] ring-1 ${styles}`}
    >
      {value}
    </span>
  );
};

/* ---------------- constants ---------------- */
// Hardcoded government tax account (destination)
const TAX_ACCOUNT = {
  accountNumber: "111122223333",       // <<< change if needed
  ifscCode: "SBIN0001234",             // <<< change if needed
  beneficiaryName: "Govt Tax Account",
  bankName: "Income Tax Dept",
};

export default function ViewAllReminders({ userId, navigate, row }) {
  const [rows] = useState(row || []);

  // filters
  const [status, setStatus] = useState("ALL");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("dueAsc");

  // derived
  const filtered = useMemo(() => {
    let r = [...rows];
    if (status !== "ALL") r = r.filter((x) => x.status === status);

    if (q) {
      const qq = q.toLowerCase();
      r = r.filter(
        (x) =>
          String(x.quarterId).includes(qq) ||
          (x.status || "").toLowerCase().includes(qq) ||
          (x.nextStage || "").toLowerCase().includes(qq)
      );
    }

    r.sort((a, b) => {
      if (sort === "dueAsc")
        return new Date(a.quarterDueDate) - new Date(b.quarterDueDate);
      if (sort === "dueDesc")
        return new Date(b.quarterDueDate) - new Date(a.quarterDueDate);
      if (sort === "amountDesc")
        return Number(b.quarterAmount) - Number(a.quarterAmount);
      return 0;
    });
    return r;
  }, [rows, status, q, sort]);

  const counts = useMemo(
    () => ({
      ALL: rows.length,
      PENDING: rows.filter((x) => x.status === "PENDING").length,
      OVERDUE: rows.filter((x) => x.status === "OVERDUE").length,
      PAID: rows.filter((x) => x.status === "PAID").length,
    }),
    [rows]
  );

  const { outstandingTotal, nextDue } = useMemo(() => {
    const open = rows.filter((x) => x.status !== "PAID");
    const q4 = rows.find((x) => x.quarterId === 4);
    const total = q4 ? Number(q4.quarterAmount || 0) : 0;
    const soonest = open
      .map((x) => new Date(x.quarterDueDate))
      .sort((a, b) => a - b)[0];
    return { outstandingTotal: total, nextDue: soonest || null };
  }, [rows]);

  const today = new Date();

  // hidden, unique note for backend reconciliation (not shown to user)
  const buildPaymentNote = (uid, quarterId) => {
    // const ts = Date.now().toString(36);
    console.log("Here----------------------",quarterId);
    return quarterId;
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="mx-auto max-w-5xl p-6 text-left">
      {/* Header */}
      <div className="mb-4 flex items-center gap-2">
        <button
          className="text-sm text-slate-600 hover:text-purple-600"
          onClick={() => navigate("/dashboard")}
        >
          <span className="inline-flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </span>
        </button>
      </div>

      {/* Quick stats */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card>
          <div className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100">
              <CalendarDays className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <div className="text-sm text-slate-500">Next due</div>
              <div className="text-base font-semibold">
                {nextDue ? fmtDate(nextDue) : "—"}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100">
              <IndianRupee className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <div className="text-sm text-slate-500">Outstanding total</div>
              <div className="text-base font-semibold">
                {rupee(outstandingTotal)}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Content */}
      <Card>
        <div className="divide-y">
          {rows.length === 0 && (
            <div className="p-6 text-slate-500">No reminders to show.</div>
          )}

          {filtered.map((r) => {
            const dueDate = new Date(r.quarterDueDate);
            const isOverdue = today > dueDate && r.status !== "PAID";

            // Build the prefill per row and pass via Link state
            const prefill = {
              accountNumber: TAX_ACCOUNT.accountNumber,
              ifscCode: TAX_ACCOUNT.ifscCode,
              beneficiaryName: TAX_ACCOUNT.beneficiaryName,
              bankName: TAX_ACCOUNT.bankName,
              amount: Number(r.quarterAmount || 0),
              // amount:Number(1000),
              note: r.quarterId, // hidden note
              // senderAccountId: "OPTIONAL_FROM_USER_ACCOUNTS",
              addedAt: new Date().toISOString(),
            };

            return (
              <div
                key={`${r.quarterId}-${r.quarterDueDate}`}
                className={`flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isOverdue ? "bg-red-50" : ""
                }`}
              >
                {/* left - title */}
                <div className="min-w-[140px]">
                  <div className="text-base font-semibold">
                    Q{r.quarterId} <span className="text-slate-500">•</span>{" "}
                    Advance Tax
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    Due:{" "}
                    <b className={isOverdue ? "text-red-600" : ""}>
                      {fmtDate(r.quarterDueDate)}
                    </b>{" "}
                    <span className="mx-1">•</span>
                    {rupee(r.quarterAmount)} <span className="mx-1">•</span>
                    <StatusChip value={r.status} />{" "}
                    <span className="mx-1">•</span>
                    <StageBadge value={r.nextStage} />
                  </div>
                </div>

                {/* right - actions */}
                <div className="flex w-full items-center gap-2 sm:w-auto">
                  {r.status !== "PAID" ? (
                    <Link
                      to="/paymentgateway"
                      state={{ prefill }}
                      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium ${
                        isOverdue
                          ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                      aria-disabled={isOverdue}
                      onClick={(e) => {
                        if (isOverdue) e.preventDefault();
                      }}
                    >
                      {isOverdue ? "Payment Closed" : "Pay Now"}
                    </Link>
                  ) : (
                    <Button
                      variant="secondary"
                      className="whitespace-nowrap"
                      disabled
                    >
                      Paid
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    className="ml-auto sm:ml-0"
                    onClick={() => alert("Edit flow TBD")}
                    title="Edit"
                  >
                    <Edit className="h-4 w-4 text-slate-600" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
