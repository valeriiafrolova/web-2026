import axios from "axios";
import { API_URL } from "./endpoints.js";

export class HttpClient {
  constructor(baseURL, { timeout = 8000 } = {}) {
    this.instance = axios.create({ baseURL, timeout, paramsSerializer: { indexes: null } });
    this.instance.interceptors.response.use(
      (response) => response,
      (error) => Promise.reject(HttpClient.normalize(error))
    );
  }

  static normalize(error) {
    if (axios.isCancel(error)) {
      const canceled = new Error("Request canceled");
      canceled.canceled = true;
      return canceled;
    }
    if (error.response) {
      const failed = new Error(`Request failed with status ${error.response.status}`);
      failed.status = error.response.status;
      return failed;
    }
    if (error.code === "ECONNABORTED") {
      return new Error("Request timed out");
    }
    return new Error("Network error. Is the API running?");
  }

  static isCanceled(error) {
    return Boolean(error?.canceled);
  }

  get(url, config) {
    return this.instance.get(url, config);
  }

  post(url, data, config) {
    return this.instance.post(url, data, config);
  }

  patch(url, data, config) {
    return this.instance.patch(url, data, config);
  }
}

export const http = new HttpClient(API_URL);
