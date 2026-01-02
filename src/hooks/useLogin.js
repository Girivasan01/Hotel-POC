import auth from "../auth/axiosInstance";
import { useAuth } from "./useAuth";

export const useLogin = () => {
  const { setUser } = useAuth();

  const login = async (email, password) => {
    const res = await auth.post("/auth/login", { email, password });
    setUser(res.data.user);
  };

  return { login };
};
