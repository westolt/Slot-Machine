import axios from "axios";
const baseUrl = `${import.meta.env.VITE_API_URL}/api/health`;

const checkConnection = async (): Promise<boolean> => {
  const res = await axios.get(`${baseUrl}`, {
    timeout: 60000,
  });

  return res.status === 200;
};

export default { checkConnection };
