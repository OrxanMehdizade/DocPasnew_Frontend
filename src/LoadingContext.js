import React, { createContext, useState, useContext, useCallback } from "react";

const LoadingContext = createContext();

export const LoadingProvider = ({ children }) => {
  const [loading, setLoadingState] = useState(false);

  const setLoading = useCallback((value) => {
    try {
      setLoadingState(Boolean(value));
    } catch (error) {
      console.error('Error setting loading state:', error);
    }
  }, []);

  const contextValue = {
    loading,
    setLoading,
  };

  return (
    <LoadingContext.Provider value={contextValue}>
      {children}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    // Return a safe default instead of throwing an error
    console.warn('useLoading must be used within a LoadingProvider');
    return {
      loading: false,
      setLoading: () => {},
    };
  }
  return context;
};
