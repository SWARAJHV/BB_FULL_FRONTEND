// import React, { useState, useEffect } from "react";
// import "../css/rtgs.css";
// import { useNavigate } from "react-router-dom";

// function RTGSTransferForm() {
//   const navigator = useNavigate();
//   const [msg, setMsg] = useState(null);
//   const [errors, setErrors] = useState({});
//   const [touched, setTouched] = useState({});
//   const [isFormValid, setIsFormValid] = useState(false);
//     const [accountList,setAccountList]=useState([]);
//   const [formData, setFormData] = useState({
//     senderAccountId: "",
//     accountNumber: "",
//     cnfaccountNumber: "",
//     ifscCode: "",           // <<-- changed key to lowercase
//     beneficiaryName: "",
//     amount: "",
//     note: ""
//   });

//   function handleChange(e) {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   }

//   function handleBlur(e) {
//     setTouched({
//       ...touched,
//       [e.target.name]: true
//     });
//   }

//   const validateForm = () => {
//     let newErrors = {};

//     // Account number validation
//     if (!formData.accountNumber) {
//       newErrors.accountNumber = "Account number is required.";
//     } else if (!/^\d{6,18}$/.test(formData.accountNumber)) {
//       newErrors.accountNumber = "Enter a valid account number (6-18 digits).";
//     }

//     // Confirm account number
//     if (formData.cnfaccountNumber !== formData.accountNumber) {
//       newErrors.cnfaccountNumber = "Account numbers do not match.";
//     }

//     // IFSC code validation (field is now ifscCode)
//     if (!formData.ifscCode) {
//       newErrors.ifscCode = "IFSC Code is required.";
//     } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(formData.ifscCode)) {
//   newErrors.ifscCode = "Enter a valid IFSC Code (e.g., HDFC0001234).";
// }


//     // Beneficiary name
//     if (!formData.beneficiaryName || !formData.beneficiaryName.trim()) {
//       newErrors.beneficiaryName = "Beneficiary name is required.";
//     }

//     // Amount validation
//     if (!formData.amount) {
//       newErrors.amount = "Amount is required.";
//     } else if (isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
//       newErrors.amount = "Enter a valid amount greater than 0.";
//     }

//     setErrors(newErrors);
//     setIsFormValid(Object.keys(newErrors).length === 0);
//   };

//   useEffect(()=>{
//     const userId="U001";
//     async function loadAccounts() {
//       try{
//         const res=await fetch(`http://localhost:8081/accounts/all/${userId}`);
//         if(!res.ok){
//           const text=await res.text();
//           throw new Error(text || `Failed to load accounts (HTTP ${res.status})`)
//         }
//         const list=await res.json();
//         console.log(list)
//         setAccountList(list);
//       }catch(err){
//         console.error("Error:", err);
//         setMsg("An error occurred while loading user accounts");
//       }
//     }
//     loadAccounts();
//   },[]);
//   // Validate whenever form data changes
//   useEffect(() => {
//     validateForm();
//   }, [formData]);

//   const handleSubmit = async (e) => {
//   e.preventDefault();
//   if (!isFormValid) return;

//   try {
//     const payload = {
//       ...formData,
//       ifscCode: formData.ifscCode ? formData.ifscCode.trim().toUpperCase() : formData.ifscCode
//     };

//     const res = await fetch("http://localhost:8081/payment/type=rtgs", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload)
//     });

//     if (res.ok) {
//       const data = await res.json();  // parse JSON response
//       const transactionId = data.transactionId;

//       if (transactionId) {
//         // Navigate to payment processing page and pass transactionId via state
//         navigator(`/payment/processing/${transactionId}`, { state: { transactionId } });
//       } else {
//         setMsg("Transaction ID missing in server response.");
//       }
//     } else {
//       const errorText = await res.text();
//       setMsg("Server error: " + errorText);
//     }
//   } catch (error) {
//     console.error("Error submitting RTGS transfer:", error);
//     setMsg("An error occurred while submitting.");
//   }
// };


//   return (
//     <div className="rtgs-hero">
//       <div className="rtgs-container">
//         <div className="rtgs-header">
//           <h2>RTGS Transfer</h2>
//           <span className="balance">
//             {/* <span>Your Balance&nbsp;:&nbsp;&nbsp;</span> */}
//             {/* <span className="balance-amt">Rs 24,321,900</span> */}
//           </span>
//         </div>

//         <form className="rtgs-form" onSubmit={handleSubmit}>
        
//           <input
//             type="text"
//             name="accountNumber"
//             onChange={handleChange}
//             onBlur={handleBlur}
//             placeholder="Account Number"
//             className="form-field"
//             value={formData.accountNumber}
//           />
//           {touched.accountNumber && errors.accountNumber && (
//             <p className="error">{errors.accountNumber}</p>
//           )}

//           <input
            

//             type="password"
//             name="cnfaccountNumber"
//             onChange={handleChange}
//             onBlur={handleBlur}
//             placeholder="Confirm Account Number"
//             className="form-field"
//             value={formData.cnfaccountNumber}
//           />
//           {touched.cnfaccountNumber && errors.cnfaccountNumber && (
//             <p className="error">{errors.cnfaccountNumber}</p>
//           )}

//           <input
//             type="text"
//             name="ifscCode"   // <<-- changed here
//             placeholder="IFSC Code"
//             className="form-field"
//             onChange={handleChange}
//             onBlur={handleBlur}
//             value={formData.ifscCode}
//           />
//           {touched.ifscCode && errors.ifscCode && (
//             <p className="error">{errors.ifscCode}</p>
//           )}

//           <input
//             type="text"
//             name="beneficiaryName"
//             placeholder="Beneficiary Name"
//             className="form-field"
//             onChange={handleChange}
//             onBlur={handleBlur}
//             value={formData.beneficiaryName}
//           />
//           {touched.beneficiaryName && errors.beneficiaryName && (
//             <p className="error">{errors.beneficiaryName}</p>
//           )}

//           <div className="amount-label">Amount</div>
//           <div className="amount-input">
//             <span>Rs</span>
//             <input
//               type="number"
//               name="amount"
//               placeholder="0"
//               onChange={handleChange}
//               onBlur={handleBlur}
//               value={formData.amount}
//             />
//           </div>
//           {touched.amount && errors.amount && (
//             <p className="error">{errors.amount}</p>
//           )}
//           <div className="form-group">
//             <select
//   className="form-field"
//   name="senderAccountId"
//   value={formData.senderAccountId}
//   onChange={handleChange}
//   onBlur={handleBlur}
//   required
// >
//   <option value>Select Account</option>
//   {accountList.map((item) => {
//     const maskedAcc = "XXXX-XXXX-" + item.accountNumber.slice(-4);
//     return (
//       <option key={item.accountNumber} value={item.accountNumber}>
//         {maskedAcc} - {item.bankName}
//       </option>
//     );
//   })}
// </select>

//             {touched.senderAccountId && errors.senderAccountId && (
//               <p className="error">{errors.senderAccountId}</p>
//             )}
//           </div>
//           <input
//             type="text"
//             name="note"
//             placeholder="Note (Optional)"
//             className="note-input"
//             onChange={handleChange}
//             onBlur={handleBlur}
//             value={formData.note}
//           />

//           <button
//             type="submit"
//             disabled={!isFormValid}
//             className={`submit-btn ${isFormValid ? "active" : "disabled"}`}
//           >
//             Proceed to Transfer
//           </button>
//         </form>

//         {msg && <div className="message">{msg}</div>}
//       </div>
//     </div>
//   );
// }

// export default RTGSTransferForm;

               import React, { useMemo,useState, useEffect } from "react";
import "../css/rtgs.css";
import { useNavigate,useLocation } from "react-router-dom";

function RTGSTransferForm() {
  const navigator = useNavigate();
  const location = useLocation();
   const userId = useMemo(
  () => location.state?.userId || localStorage.getItem("userId") || "",
  [location.state?.userId]
);
  const [msg, setMsg] = useState(null);
  const [accountList, setAccountList] = useState([]);
  
  // 🔹 Hardcoded beneficiaries for now (swap with API later)
  const beneficiaries = [
    { id: "B001", beneficiaryName: "Anjali Mehra", accountNumber: "6007008001", ifscCode: "CNRB0000567", bankName: "CANARA Bank" },
    { id: "B002", beneficiaryName: "Anita Verma", accountNumber: "987654321098", ifscCode: "ICIC0005678", bankName: "ICICI Bank" },
    { id: "B003", beneficiaryName: "Mayank Mukharjee", accountNumber: "7008009121", ifscCode: "BARB0XYZ123", bankName: "Bank of Baroda" },
    { id: "B004", beneficiaryName: "Pavitra Dubey", accountNumber: "7008009431", ifscCode: "BARB0XYZ123", bankName: "Bank of Baroda" }

  ];

  // Form state with the EXACT keys your backend expects
  const [formData, setFormData] = useState({
    senderAccountId: "",
    accountNumber: "",
    ifscCode: "",
    beneficiaryName: "",
    amount: "",
    note: ""
  });

  const [beneficiaryId, setBeneficiaryId] = useState(""); // only for UI selection
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  //  const userId = "U001";
  // Load accounts from backend (unchanged)
  useEffect(() => {
  if (userId) localStorage.setItem("userId", userId);
}, [userId]);
  useEffect(() => {
    // TODO: replace with real logged-in user id
    // (async () => {
    //   try {
    //     const res = await fetch(`http://localhost:8081/accounts/all/${userId}`);
    //     if (!res.ok) throw new Error(await res.text());
    //     setAccountList(await res.json());
    //   } catch (err) {
    //     console.error(err);
    //     setMsg("An error occurred while loading user accounts");
    //   }
    // })();
  // }, []
if (!userId) return; // wait until we have a userId
 (async () => {
    try {
      const res = await fetch(`http://localhost:8081/accounts/all/${userId}`);
      if (!res.ok) throw new Error(await res.text());+      setAccountList(await res.json());
   } catch (err) {
     console.error(err);
     setMsg("An error occurred while loading user accounts");
   }
  })();
}, [userId]);

  // When beneficiary changes, auto-fill the three fields (still disabled)
  const handleBeneficiaryChange = (val) => {
    setBeneficiaryId(val);
    const ben = beneficiaries.find(b => String(b.id) === String(val));
    setFormData(fd => ({
      ...fd,
      accountNumber: ben?.accountNumber || "",
      ifscCode: (ben?.ifscCode || "").toUpperCase(),
      beneficiaryName: ben?.beneficiaryName || ""
    }));
    setTouched(t => ({
      ...t,
      accountNumber: false,
      ifscCode: false,
      beneficiaryName: false
    }));
  };

  const markTouched = (field) => setTouched(t => ({ ...t, [field]: true }));
  const shouldShowError = (field) => !!errors[field] && (touched[field] || submitAttempted);

  const validate = () => {
    const e = {};
    if (!beneficiaryId) e.beneficiaryId = "Please select a beneficiary.";
    if (!formData.senderAccountId) e.senderAccountId = "Please select a sender account.";
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      e.amount = "Enter a valid amount greater than 0.";
    }
    // Defensive: ensure these are present before submit (they’re auto-filled)
    if (!formData.accountNumber) e.accountNumber = "Account number is required.";
    if (!formData.ifscCode) e.ifscCode = "IFSC Code is required.";
    if (!formData.beneficiaryName?.trim()) e.beneficiaryName = "Beneficiary name is required.";

    setErrors(e);
    setIsFormValid(Object.keys(e).length === 0);
  };

  useEffect(() => {
    validate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaryId, formData.senderAccountId, formData.amount, formData.accountNumber, formData.ifscCode, formData.beneficiaryName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    validate();
    if (!isFormValid) return;

    try {
      const payload = {
        senderAccountId: formData.senderAccountId,
        accountNumber: formData.accountNumber,
        ifscCode: formData.ifscCode?.toUpperCase() || "",
        beneficiaryName: formData.beneficiaryName,
        amount: parseFloat(formData.amount),
        note: formData.note?.trim() || ""
      };

      const res = await fetch("http://localhost:8081/pay2/type=neft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        const transactionId = data?.transactionId;
        if (transactionId) {
          navigator(`/payment/OAUTH/${transactionId}`, { state: { transactionId,userId } });
        } else {
          setMsg("Transaction ID missing in server response.");
        }
      } else {
        const errorText = await res.text();
        setMsg("Server error: " + errorText);
      }
    } catch (error) {
      console.error("Error submitting NEFT transfer:", error);
      setMsg("An error occurred while submitting.");
    }
  };

  return (
    <div className="rtgs-hero">
      <div className="rtgs-container">
        <div className="rtgs-header">
          <h2>NEFT Transfer</h2>
        </div>

        <form className="rtgs-form" onSubmit={handleSubmit}>
          {/* Beneficiary dropdown (drives the 3 auto-filled fields) */}
          <div className="form-group">
            <select
              className="form-field"
              name="beneficiaryId"
              value={beneficiaryId}
              onChange={(e) => { handleBeneficiaryChange(e.target.value); markTouched("beneficiaryId"); }}
              onBlur={() => markTouched("beneficiaryId")}
              required
            >
              <option value="">Select Beneficiary</option>
              {beneficiaries.map((b) => {
                const masked = b.accountNumber ? "XXXX-XXXX-" + String(b.accountNumber).slice(-4) : "";
                return (
                  <option key={b.id} value={b.id}>
                    {b.beneficiaryName} • {masked} {b.bankName ? `• ${b.bankName}` : ""}
                  </option>
                );
              })}
            </select>
            {shouldShowError("beneficiaryId") && <p className="error">{errors.beneficiaryId}</p>}
          </div>

          {/* Read-only fields still present in state & payload */}
          <input
            type="text"
            className="form-field"
            placeholder="Account Number"
            value={formData.accountNumber}
            disabled
            readOnly
          />
          {shouldShowError("accountNumber") && <p className="error">{errors.accountNumber}</p>}

          <input
            type="text"
            className="form-field"
            placeholder="IFSC Code"
            value={formData.ifscCode}
            disabled
            readOnly
          />
          {shouldShowError("ifscCode") && <p className="error">{errors.ifscCode}</p>}

          <input
            type="text"
            className="form-field"
            placeholder="Beneficiary Name"
            value={formData.beneficiaryName}
            disabled
            readOnly
          />
          {shouldShowError("beneficiaryName") && <p className="error">{errors.beneficiaryName}</p>}

          {/* Sender account (from backend) */}
          <div className="form-group">
            <select
              className="form-field"
              name="senderAccountId"
              value={formData.senderAccountId}
              onChange={(e) => { setFormData(fd => ({ ...fd, senderAccountId: e.target.value })); markTouched("senderAccountId"); }}
              onBlur={() => markTouched("senderAccountId")}
              required
            >
              <option value="">Select Account</option>
              {accountList.map((item) => {
                const maskedAcc = "XXXX-XXXX-" + String(item.accountNumber).slice(-4);
                return (
                  <option key={item.accountNumber} value={item.accountNumber}>
                    {maskedAcc} - {item.bankName}
                  </option>
                );
              })}
            </select>
            {shouldShowError("senderAccountId") && <p className="error">{errors.senderAccountId}</p>}
          </div>

          {/* Amount */}
          <div className="amount-label">Amount</div>
          <div className="amount-input">
            <span>Rs</span>
            <input
              type="number"
              name="amount"
              placeholder="0"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={(e) => { setFormData(fd => ({ ...fd, amount: e.target.value })); markTouched("amount"); }}
              onBlur={() => markTouched("amount")}
            />
          </div>
          {shouldShowError("amount") && <p className="error">{errors.amount}</p>}

          {/* Note */}
          <input
            type="text"
            name="note"
            placeholder="Note (Optional)"
            className="note-input"
            value={formData.note}
            onChange={(e) => setFormData(fd => ({ ...fd, note: e.target.value }))}
          />

          <button
            type="submit"
            disabled={!isFormValid}
            className={`submit-btn ${isFormValid ? "active" : "disabled"}`}
          >
            Proceed to Transfer
          </button>
          {msg && <p className="global-error">Insufficient Funds</p>}
        </form>

        {msg && <div className="message">{msg}</div>}
      </div>
    </div>
  );
}

export default RTGSTransferForm;
