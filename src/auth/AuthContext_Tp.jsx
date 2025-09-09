import { createContext, useContext, useState, useEffect } from "react";
import { fetchMe } from "../api/api";
import useSessionUser from "../hooks/useSessionUser";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/api";

const AuthContext = createContext(null);


export function AuthProvider({ children }) {
   const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
  });

  const setAuth = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Optional: verify token on start
  // useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   if (token && !user) {
  //     fetchMe()
  //       .then(setUser)
  //       .catch(() => logout());
  //   }
  // }, []); // run once

  const submit = async (form) => {
        // e.preventDefault();
        // setTouched({ email: true, password: true });
        // setServerError("");
    
        // if (hasErrors) return;
    
        try {
          const data = await login(form); // { token, user }
          setUser(data.user)
          setAuth(data);
          navigate("/timedpayment");
        } catch (err) {
          console.log(err?.response?.data?.message || "Invalid credentials");
        }
      };
    
        const { email } = useSessionUser(); // returns { userId } when logged in
       
    
        useEffect(() => {
          if (email) {
            submit({ email });
          }
        }, [email]);
          

  return (
    <AuthContext.Provider value={{ user, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
