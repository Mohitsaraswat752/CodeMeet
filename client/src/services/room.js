const API_URL = `${import.meta.env.VITE_API_URL}/rooms`;

export async function createRoom() {
  const response = await fetch(`${API_URL}/create`, {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Room creation failed");
  }

  return data.room;
}
