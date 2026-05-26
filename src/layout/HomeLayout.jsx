import { Outlet } from "react-router-dom";

const HomeLayout = () => {
  return (
    <div>
      <h1>Welcome to MockApp e-commerce</h1>
      <p>Your one-stop shop for all your needs!</p>
      <Outlet />
    </div>
  );
};

export default HomeLayout;
