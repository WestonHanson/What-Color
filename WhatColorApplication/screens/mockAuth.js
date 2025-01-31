export const mockLogin = async (email, password) => {
    // Simulate a delay for the mock login
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, token: 'mock-token' });
      }, 1000);
    });
  };