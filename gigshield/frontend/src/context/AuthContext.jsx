import React, { createContext, useContext, useState, useEffect } from "react";
import { getMe, logoutWorker } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionActive, setSessionActive] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      getMe()
        .then(({ data }) => {
          setWorker(data.worker);
          setSessionActive(data.sessionActive);
        })
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, workerData) => {
    localStorage.setItem("token", token);
    setWorker(workerData);
    setSessionActive(true);
  };

  const logout = async () => {
    try { await logoutWorker(); } catch (e) {}
    localStorage.removeItem("token");
    setWorker(null);
    setSessionActive(false);
  };

  return (
    <AuthContext.Provider value={{ worker, loading, sessionActive, login, logout, setWorker }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
