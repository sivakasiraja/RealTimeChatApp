export const api = {
  async getMessages(apiBase) {
    const res = await fetch(`${apiBase}/api/messages`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Failed to fetch messages');
    }
    return data;
  }
};

