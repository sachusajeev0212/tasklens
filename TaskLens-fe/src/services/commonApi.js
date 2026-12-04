import axios from 'axios';

const getStoredToken = () => {
  try {
    const raw = localStorage.getItem('teamtask_auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
};

export const commonApi = async (method, url, reqBody, reqHeader) => {
  const token = getStoredToken();
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const reqConfig = {
    method,
    url,
    data: reqBody,
    timeout: 8000,
    headers: reqHeader ? { ...defaultHeaders, ...reqHeader } : defaultHeaders
  };

  try {
    const response = await axios(reqConfig);
    return response;
  } catch (error) {
    if (error.response) {
      return error.response;
    }
    throw error;
  }
};

export const axiosConfig = commonApi;
export default commonApi;
