import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api/fetcher";


const AuthCtx = createContext({ status: "checking", user: null });


export function AuthProvider({ children }) {
const [auth, setAuth] = useState({ status: "checking", user: null });


useEffect(() => {
let alive = true;
(async () => {
try {
const res = await apiFetch("/auth/me");
if (!alive) return;
if (res.ok) {
const user = await res.json(); // { userId, email, name? }
setAuth({ status: "ok", user });
} else {
setAuth({ status: "no", user: null });
}
} catch (e) {
setAuth({ status: "no", user: null });
}
})();
return () => { alive = false; };
}, []);


return <AuthCtx.Provider value={auth}>{children}</AuthCtx.Provider>;
}


export function useAuth() {
return useContext(AuthCtx);
}