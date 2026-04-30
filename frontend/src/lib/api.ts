const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || 'API 요청 중 오류가 발생했습니다.');
  }

  return res.json();
}

export const usersApi = {
  join: (partyId: string, nickname: string) => 
    apiRequest('/users/join', {
      method: 'POST',
      body: JSON.stringify({ partyId, nickname }),
    }),
  get: (userId: string) => apiRequest(`/users/${userId}`),
};

export const partiesApi = {
  get: (id: string) => apiRequest(`/parties/${id}`),
};

export const interactionsApi = {
  sendMessage: (senderId: string, receiverId: string, content: string) =>
    apiRequest('/interactions/message', {
      method: 'POST',
      body: JSON.stringify({ senderId, receiverId, content }),
    }),
  sendHeart: (senderId: string, receiverId: string, type: 'LIKE' | 'CUPID') =>
    apiRequest('/interactions/heart', {
      method: 'POST',
      body: JSON.stringify({ senderId, receiverId, type }),
    }),
};
