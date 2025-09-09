// // src/components/TransactionSuccess.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate, useLocation, useParams } from "react-router-dom";
// import "../css/success.css";
// import { apiFetch } from "../api/fetcher";
// import { useAuth } from "../auth/AuthContext";

// // Adjust if your BE path differs (e.g., /me/transactions/:id or /me/payment/txns/:id)
// const DETAILS_PATH = (id) => `/me/transactions/${encodeURIComponent(id)}`;

// function formatDate(dateLike) {
//   if (!dateLike) return "-";
//   try {
//     const d = typeof dateLike === "number"
//       ? new Date(dateLike < 1e12 ? dateLike * 1000 : dateLike)
//       : new Date(dateLike);
//     return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
//   } catch { return "-"; }
// }

// export default function TransactionSuccess() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { TNXID: idFromParam } = useParams(); // your route is /payment/success/:TNXID
//   const { status } = useAuth();

//   const transactionId = useMemo(
//     () => idFromParam || location.state?.transactionId || "",
//     [idFromParam, location.state?.transactionId]
//   );

//   const [txnData, setTxnData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     if (status === "no") {
//       window.location.replace("/login");
//       return;
//     }
//     if (status !== "ok") return; // wait for session

//     if (!transactionId) {
//       setError("Transaction ID not provided");
//       setLoading(false);
//       return;
//     }

//     let alive = true;
//     (async () => {
//       try {
//         const res = await apiFetch(DETAILS_PATH(transactionId));
//         if (!res.ok) throw new Error(await res.text());
//         const data = await res.json();

//         // normalize a bit so UI is resilient
//         const shaped = {
//           txnId: data.txnId ?? data.transactionId ?? transactionId,
//           amount: Number(data.amount ?? data.txnAmount ?? 0),
//           recipientName:
//             data.recipientName ?? data.beneficiaryName ?? data.name ?? "Unknown Recipient",
//           txnDate: data.txnDate ?? data.date ?? data.createdAt ?? data.timestamp ?? null,
//           txnType: data.txnType ?? data.type ?? data.channel ?? "-",
//           txnStatus: (data.txnStatus ?? data.status ?? "pending").toString(),
//           rewardsEarned: data.rewardsEarned ?? data.rewards ?? "-",
//           remarks: data.remarks ?? data.message ?? "",
//         };

//         if (alive) { setTxnData(shaped); setError(""); }
//       } catch (err) {
//         if (alive) setError(err.message || "Failed to fetch transaction details");
//       } finally {
//         if (alive) setLoading(false);
//       }
//     })();

//     return () => { alive = false; };
//   }, [status, transactionId]);

//   if (status === "checking" || loading) return <div>Loading transaction details...</div>;
//   if (error) return <div>Error: {error}</div>;
//   if (!txnData) return <div>No transaction data found.</div>;

//   const formattedDate = formatDate(txnData.txnDate);
//   const statusLc = txnData.txnStatus.toLowerCase();
//   const statusClass =
//     statusLc === "success" ? "success" : statusLc === "failed" ? "failed" : "pending";
//   const mainText =
//     statusLc === "success" ? "Transfer Successful" :
//     statusLc === "failed"  ? "Transfer Failed" : "Pending";
//   const desc =
//     statusLc === "success" ? "Your transaction was successful" :
//     statusLc === "failed"  ? (txnData.remarks || "Your transaction could not be completed") :
//                              "Your transaction is being processed";

//   const recipientDisplay =
//     txnData.recipientName && txnData.recipientName !== "NA"
//       ? txnData.recipientName
//       : "Unknown Recipient";

//   return (
//     <div className="container">
//       <div className="card">
//         <div className={`status-bar ${statusClass}`}>
//           <div className="status-content no-icon">
//             <div className="status">
//               <div className={`success-text ${statusClass}`}>{mainText}</div>
//               <div className="desc">{desc}</div>
//             </div>
//           </div>
//         </div>

//         <div className="top-content">
//           <div className="amount">
//             ₹ {Number(txnData.amount || 0).toLocaleString("en-IN")}
//           </div>

//           <div className="payee-details">
//             <div className="name">{recipientDisplay}</div>
//           </div>

//           <div className="txn-details">
//             <div className="row">
//               <span className="label">Transaction ID</span>
//               <span className="value">{txnData.txnId || "-"}</span>
//             </div>
//             <div className="row">
//               <span className="label">Date</span>
//               <span className="value">{formattedDate}</span>
//             </div>
//             <div className="row">
//               <span className="label">Payment Type</span>
//               <span className="value">{txnData.txnType || "-"}</span>
//             </div>
//             <div className="row">
//               <span className="label">Status</span>
//               <span className="value">{txnData.txnStatus || "-"}</span>
//             </div>
//             <div className="row">
//               <span className="label">Rewards Earned</span>
//               <span className="value">{txnData.rewardsEarned ?? "-"}</span>
//             </div>
//           </div>

//           <div className="back-home">
//             <button onClick={() => navigate("/home")}>Back to Home</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useState } from "react";
import "../css/success.css";
import { useNavigate, useLocation } from "react-router-dom";
import { apiFetch } from "../api/fetcher";

function TransactionSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const transactionId = location.state?.transactionId;

  const [txnData, setTxnData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!transactionId) {
      setError("Transaction ID not provided");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const res =await apiFetch(`/payment/txns/details/${transactionId}`);

        if (!res.ok) throw new Error("Failed to fetch transaction details");
        const data = await res.json();
        setTxnData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [transactionId]);

  const formattedDate = (() => {
    try {
      return txnData?.txnDate
        ? new Date(txnData.txnDate).toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
          })
        : "-";
    } catch {
      return "-";
    }
  })();

  const status = (txnData?.txnStatus || "pending").toLowerCase();
  let statusClass, mainText, desc;
  if (status === "success") {
    statusClass = "success";
    mainText = "Transfer Successful";
    desc = "Your transaction was successful";
  } else if (status === "failed") {
    statusClass = "failed";
    mainText = "Transfer Failed";
    desc = txnData?.remarks || "Your transaction could not be completed";
  } else {
    statusClass = "pending";
    mainText = "Pending";
    desc = "Your transaction is being processed";
  }

  if (loading) return <div>Loading transaction details...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!txnData) return <div>No transaction data found.</div>;

  return (
    <div className="container">
      <div className="card">
        <div className={`status-bar ${statusClass}`}>
          <div className="status-content no-icon">
            <div className="status">
              <div className={`success-text ${statusClass}`}>{mainText}</div>
              <div className="desc">{desc}</div>
            </div>
          </div>
        </div>

        <div className="top-content">
          <div className="amount">₹ {Number(txnData.amount || 0).toLocaleString()}</div>
          <div className="payee-details">
            <div className="name">{txnData.recipientName!="NA" || "Unknown Recipient"}</div>
          </div>

          <div className="txn-details">
            <div className="row">
              <span className="label">Transaction ID</span>
              <span className="value">{txnData.txnId || "-"}</span>
            </div>
            <div className="row">
              <span className="label">Date</span>
              <span className="value">{formattedDate}</span>
            </div>
            <div className="row">
              <span className="label">Payment Type</span>
              <span className="value">{txnData.txnType || "-"}</span>
            </div>
            <div className="row">
              <span className="label">Status</span>
              <span className="value">{txnData.txnStatus || "-"}</span>
            </div>
            <div className="row">
              <span className="label">Rewards Earned</span>
              <span className="value">{txnData.rewardsEarned ?? "-"}</span>
            </div>
          </div>

          <div className="back-home">
            <button onClick={() => navigate("/home")}>Back to Home</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionSuccess;
