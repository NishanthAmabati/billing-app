const API_BASE_URL = "http://192.168.1.12:8002"

export const apiEndpoints = {
  customers: `${API_BASE_URL}/customers/`,
  items: `${API_BASE_URL}/items/`,
  orders: `${API_BASE_URL}/orders/`,
  bills: `${API_BASE_URL}/bills/`,
  billByOrder: (orderId: number) => `${API_BASE_URL}/bills/${orderId}`,
}

// Helper function for making API requests
export const apiRequest = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  })
  return response
}