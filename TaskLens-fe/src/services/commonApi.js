import axios from 'axios';

export const commonApi = async (method, url, reqBody, reqHeader) => {
  const reqConfig = {
    method,
    url,
    data: reqBody,
    headers: reqHeader ? reqHeader : { "Content-Type": "application/json" }
  };

  try {
    const response = await axios(reqConfig);
    return response;
  } catch (error) {
    return error;
  }
};

export const axiosConfig = commonApi;
export default commonApi;
