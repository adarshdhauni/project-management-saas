import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { useGetMeQuery } from "../authApi";
import { clearCredentials, setCredentials } from "../authSlice";

const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();

  const { data, isSuccess, isError } = useGetMeQuery();

  useEffect(() => {
    if (isSuccess && data?.data?.user) {
      dispatch(setCredentials(data.data.user));
    }
  }, [data, isSuccess, dispatch]);

  useEffect(() => {
    if (isError) {
      dispatch(clearCredentials());
    }
  }, [isError, dispatch]);

  return children;
};

export default AuthInitializer;
