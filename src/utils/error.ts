import axios from "axios";

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data && typeof data.message === "string" && data.message.length > 0) {
      return data.message;
    }
    if (!error.response) {
      return "Unable to reach the server. Please make sure the backend is running.";
    }
    return error.message;
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  return fallback;
}
