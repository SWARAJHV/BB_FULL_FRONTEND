// import React, { useEffect, useState } from 'react';
// import { BrowserRouter as Router } from 'react-router-dom';
// import AdminApp from './apps/admin/AdminApp';
// import UserApp from './apps/user/UserApp';
// import LoginPage from './LoginPage';
// import './index.css';
// import api from './api/client';
// import { apiFetch } from './api/fetcher';
// import Navbar from './components/Navbar';
// import Footer from './components/Footer';

// function normalizeList(data) {
//   if (Array.isArray(data)) return data;
//   if (data && Array.isArray(data.items)) return data.items;
//   if (data && Array.isArray(data.content)) return data.content;
//   if (data && typeof data === 'object') return Object.values(data);
//   return [];
// }

// function App5() {
//   const [currentUser, setCurrentUser] = useState(null);
//   const [user, setUser] = useState(null);     // e.g. { userId, email?, name? }
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let alive = true;
//     (async () => {
//       try {
//         setLoading(true);
//         // '/auth/me' returns { userId } in your backend
//         const res = await apiFetch("/auth/me");
//         if (!res.ok) {
//           if (alive) { 
//             setUser(null); 
//             setError("Unauthenticated"); 
//           }
//           return;
//         }
//         const data = await res.json(); // { userId, email?, role? }
//         console.log("---------------Session user data:", data);
//         if (alive) { 
//           setUser(data); 
//           setError(""); 
//         }
//       } catch (e) {
//         if (alive) { 
//           setUser(null); 
//           setError(e.message || "Failed to load session"); 
//         }
//       } finally {
//         if (alive) setLoading(false);
//       }
//     })();
//     return () => { alive = false; };
//   }, []);

//   // Log when session user changes
//   useEffect(() => {
//     console.log("---------Session user changed:", user);
//   }, [user]);

//   // Redirect to login if not authenticated
//   useEffect(() => {
//     if (!loading && !user) {
//       window.location.replace("/login");
//     }
//   }, [loading, user]);

//   // Auto-login when we have session user data
//   useEffect(() => {
//     if (user && !currentUser) {
//       const email = user.email;
//       const role = user.role || 'user';
      
//       if (email) {
//         // Auto-login user by email if session exists
//         handleLogin(role, { email });
//       }
//     }
//   }, [user, currentUser]);

//   const handleLogin = async (role, payload) => {
//     if (role === 'admin') {
//       try {
//         const adminEmail = payload.email;
        
//         // Use the existing search endpoint with email parameter
//         const userResponse = await api.get('/users/search', { 
//           params: { email: adminEmail } 
//         });
//         const adminUser = userResponse.data;
        
//         console.log('Admin user data:', adminUser); // Check what's returned
        
//         if (!adminUser) {
//           alert('Admin user not found: ' + adminEmail);
//           return;
//         }
        
//         // Check the appAdmin field directly from the search response
//         if (!adminUser.appAdmin) {
//           alert('Access denied: You are not an administrator');
//           return;
//         }
        
//         // Only set as admin if verified
//         setCurrentUser({ 
//           role: 'admin', 
//           name: adminUser.email,
//           id: adminUser.userId,
//           email: adminUser.email
//         });
        
//       } catch (error) {
//         alert('Admin login failed: ' + (error.response?.data?.message || 'User not found or not an admin'));
//       }
//       return;
//     }

//     // User login code (uses the same search endpoint)
//     const { email } = payload || {};
//     try {
//       const res = await api.get('/users/search', { params: { email } });
//       const u = res.data;
//       if (!u) {
//         alert('No user found for email: ' + email);
//         return;
//       }

//       setCurrentUser({
//         role: 'user',
//         email,
//         name: email,
//         id: u.userId ?? u.user_id,
//         points: Number(u.points) || 0
//       });

//     } catch (e) {
//       alert('Failed to resolve user: ' + (e?.response?.data?.message || e.message));
//     }
//   };

//   const handleLogout = () => {
//     setCurrentUser(null);
//     // Optionally also clear the session
//     // await apiFetch('/auth/logout', { method: 'POST' });
//     window.location.replace("/login");
//   };

//   // Show loading state
//   if (loading) {
//     return <div style={{ padding: 24 }}>Checking session...</div>;
//   }

//   // If no currentUser yet, show login page
//   if (!currentUser) {
//     // handleLogin(user?.role, { email: user?.email }); // Attempt auto-login if we have session email
//     return <LoginPage onLogin={handleLogin} />;
//   }

//   // Render the appropriate app based on role
//   return (
//     <>
//       <Navbar />
//       {currentUser.role === 'admin' ? (
//         <AdminApp user={currentUser} onLogout={handleLogout} />
//       ) : (
//         <UserApp user={currentUser} onLogout={handleLogout} />
//       )}
//       <Footer />
//     </>
//   );
// }

// export default App5;

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import AdminApp from './apps/admin/AdminApp';
import UserApp from './apps/user/UserApp';
import LoginPage from './LoginPage';
import './index.css';
import api from './api/client';
import { apiFetch } from './api/fetcher';
import Navbar from './components/Navbar';
// import Footer from './components/Footer';

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.content)) return data.content;
  if (data && typeof data === 'object') return Object.values(data);
  return [];
}

function App5() {
  const [currentUser, setCurrentUser] = useState(null);
  const [user, setUser] = useState(null);     // e.g. { userId, email?, name? }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        // '/auth/me' returns { userId } in your backend
        const res = await apiFetch("/auth/me");
        if (!res.ok) {
          if (alive) { 
            setUser(null); 
            setError("Unauthenticated"); 
          }
          return;
        }
        const data = await res.json(); // { userId, email?, role? }
        console.log("---------------Session user data:", data);
        if (alive) { 
          setUser(data); 
          setError(""); 
        }
      } catch (e) {
        if (alive) { 
          setUser(null); 
          setError(e.message || "Failed to load session"); 
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Log when session user changes
  useEffect(() => {
    console.log("---------Session user changed:", user);
  }, [user]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      window.location.replace("/login");
    }
  }, [loading, user]);

  // Auto-login when we have session user data
  useEffect(() => {
    if (user && !currentUser) {
      const email = user.email;
      const role = user.role || 'user';
      
      if (email) {
        // Auto-login user by email if session exists
        handleLogin(role, { email });
      }
    }
  }, [user, currentUser]);

  const handleLogin = async (role, payload) => {
    if (role === 'admin') {
      try {
        const adminEmail = payload.email;
        
        // Use the existing search endpoint with email parameter
        const userResponse = await api.get('/users/search', { 
          params: { email: adminEmail } 
        });
        const adminUser = userResponse.data;
        
        console.log('Admin user data:', adminUser); // Check what's returned
        
        if (!adminUser) {
          alert('Admin user not found: ' + adminEmail);
          return;
        }
        
        // Check the appAdmin field directly from the search response
        if (!adminUser.appAdmin) {
          alert('Access denied: You are not an administrator');
          return;
        }
        
        // Only set as admin if verified
        setCurrentUser({ 
          role: 'admin', 
          name: adminUser.email,
          id: adminUser.userId,
          email: adminUser.email
        });
        
      } catch (error) {
        alert('Admin login failed: ' + (error.response?.data?.message || 'User not found or not an admin'));
      }
      return;
    }

    // User login code (uses the same search endpoint)
    const { email } = payload || {};
    try {
      const res = await api.get('/users/search', { params: { email } });
      const u = res.data;
      if (!u) {
        alert('No user found for email: ' + email);
        return;
      }

      setCurrentUser({
        role: 'user',
        email,
        name: email,
        id: u.userId ?? u.user_id,
        points: Number(u.points) || 0
      });

    } catch (e) {
      alert('Failed to resolve user: ' + (e?.response?.data?.message || e.message));
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    // Optionally also clear the session
    // await apiFetch('/auth/logout', { method: 'POST' });
    window.location.replace("/login");
  };

  // Show loading state
  if (loading) {
    return <div style={{ padding: 24 }}>Checking session...</div>;
  }

  // If no currentUser yet, show login page
  if (!currentUser) {
    // handleLogin(user?.role, { email: user?.email }); // Attempt auto-login if we have session email
    return <LoginPage onLogin={handleLogin} />;
  }

  // Render the appropriate app based on role
  // return (
  //   <>
  //     <Navbar />
  //     {currentUser.role === 'admin' ? (
  //       <AdminApp user={currentUser} onLogout={handleLogout} />
  //     ) : (
  //       <UserApp user={currentUser} onLogout={handleLogout} />
  //     )}
  //     <Footer />
  //   </>
  // );
  return (
  <>
    <Navbar />
    {currentUser.role === 'admin' ? (
      <AdminApp user={currentUser} onLogout={handleLogout} />
    ) : (
      <UserApp user={currentUser} onLogout={handleLogout} />
    )}
  </>
);

}

export default App5;