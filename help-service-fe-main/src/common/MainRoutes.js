import React from "react";
import {Navigate, Route, Routes} from 'react-router-dom';
import ChooseRole from "./ChooseRole";
import Product from "../pages/product/Product";
import PageList from "../pages/fbPage/PageList";
import MainOrder from "../pages/order/MainOrder";
import OrderForDrivers from "../pages/order/driverOrder/OrderForDrivers";
import UserNoteList from "../pages/accountant/UserNoteList";
import UserRoleMap from "../pages/userRoleMap/UserRoleMap";
import MarketingProduct from "../pages/marketing/MarketingProduct";
import CalculateOrderPayment from "../pages/order/driverOrder/CalculateOrderPayment";
import SalaryMain from "../pages/accountant/SalaryMain";
import {MainPaymentCalc} from "../pages/order/driverOrder/MainPaymentCalc";
import {SalaryConfig} from "../pages/salaryConfig/SalaryConfig";

export default function MainRoutes() {

  // шинээр component үүсгэхдээ pages дотор утга утгаар нь folder үүсгээд service дуудахдаа serviceUrl дотр утга утгаар нь object болгоод яваарай
  const getComponent = (code) => {
    if (code === "dashboard") return "This is dashboard. Hello world!";
    if (code === "DRIVER_ORDER") return <OrderForDrivers />;
    if (code === "MANAGE_DELIVERY") return <OrderForDrivers />;
    if (code === "PRODUCT") return <Product />;
    if (code === "FB_PAGE") return <PageList />;
    if (code === "chooseRole") return <ChooseRole />;
    if (code === "SALARY_LIST") return <SalaryMain />;
    if (code === "USER_NOTE") return <UserNoteList />;
    if (code === "USER_MAP") return <UserRoleMap />;
    if (code === "MAKE_ORDER") return <MainOrder />;
    if (code === "SENIOR_OPERATOR_ORDER") return <MainOrder />;
    if (code === "PREPARE_ORDER") return <MainOrder />;
    if (code === "MARKETING") return <MarketingProduct />;
    if (code === "CALCULATE") return <CalculateOrderPayment />;
    if (code === "ACC_CALCULATE") return <MainPaymentCalc />;
    if (code === "SALARY_CONFIG") return <SalaryConfig />;
    // return  <PageList />;
    return "No page found";
  }

  const getRoutes = () => {
    const menus = JSON.parse(localStorage.getItem("menuList"));
    let routes = [{path: "chooseRole", code: "chooseRole"}];
    let redirectUrl = "/chooseRole";

    if (menus) {
      routes.push(...menus);
      redirectUrl = menus.length > 0 ? menus[0].path : "/chooseRole";
    }

    return (
      <Routes>
        {routes.map((route, index) => (
          <Route key={index} path={route.path} element={getComponent(route.code)} />
        ))}
        <Route path="*" element={<Navigate to={redirectUrl} replace />} />
      </Routes>
    );
  };

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" />;
  }

  return getRoutes();
}
