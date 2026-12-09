import { useEffect } from "react";
import { useAppDispatch } from "../redux/hooks";
import { restoreSession } from "../redux/slices/auth.slice";

interface AuthInitializerProps {
  children: React.ReactNode;
}

const AuthInitializer = ({ children }: AuthInitializerProps) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return <>{children}</>;
};

export default AuthInitializer;