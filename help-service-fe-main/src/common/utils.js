import axios from "axios";
import { Badge, message } from "antd";
import moment from "moment";
import {
  CalculatorOutlined,
  OrderedListOutlined,
  ProductOutlined,
  UserOutlined,
} from "@ant-design/icons";
import React from "react";
import dayjs from "dayjs";

// const pushRouter = (url) => {
//   window.location.href = url;
// };

const isNullOrEmptyArray = (value) => {
  return !value || value.length === 0;
};

const getService = async (serviceUrl, body, responseType = "json") => {
  try {
    const response = await axios.get(`/api/${serviceUrl}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      params: body,
      responseType: responseType,
    });
    return response.data;
  } catch (error) {
    getServiceErrorMsg(error);
  }
};

const postService = async (serviceUrl, body) => {
  try {
    const config = {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    };
    const response = await axios.post(`/api/${serviceUrl}`, body, config);
    return response.data;
  } catch (error) {
    getServiceErrorMsg(error);
  }
};

export const postServiceWithFile = async (url, body) => {
  try {
    const config = {
      headers: {
        "Content-type": "multipart/form-data",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    };
    const response = await axios.post(`/api/${url}`, body, config);
    return response.data;
  } catch (error) {
    getServiceErrorMsg(error);
  }
};

function getServiceErrorMsg(error) {
  if (error?.response.status === 401) {
    // localStorage.clear();
    // pushRouter("/login");
    let body = {
      grant_type: "refresh_token",
      refresh_token: localStorage.getItem("refreshToken"),
    };
    refreshTokenService(body).then((result) => {
      if (!result) {
        localStorage.clear();
        window.location.href = "/login";
        return;
      }

      localStorage.setItem("token", result.id_token);
      localStorage.setItem("refreshToken", result.refresh_token);
      void message.info("Хандалт шинэчлэгдлээ. Дахин ачаална уу");
    });
    return;
  }

  let msg = error?.message;
  if (error?.response?.data?.message) msg = error.response.data.message;
  message.warning(msg);
}

const getTokenService = async (body) => {
  try {
    const response = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=AIzaSyCOy1MX-OGmgVeLydxb2Up92ryliJFn9fk`,
      body
    );
    return response.data;
  } catch (error) {
    let msg = error?.message;
    if (error?.response?.data?.error?.message)
      msg = error.response.data.error.message;
    if (msg === "INVALID_LOGIN_CREDENTIALS")
      msg = "Нэвтрэх нэр эсвэл нууц үг буруу байна";
    message.warning(msg);
  }
};

const refreshTokenService = async (body) => {
  try {
    const response = await axios.post(
      `https://securetoken.googleapis.com/v1/token?key=AIzaSyCOy1MX-OGmgVeLydxb2Up92ryliJFn9fk`,
      body
    );
    return response.data;
  } catch (error) {
    let msg = error?.message;
    if (error?.response?.data?.error?.message)
      msg = error.response.data.error.message;
    if (msg === "INVALID_LOGIN_CREDENTIALS")
      msg = "Нэвтрэх нэр эсвэл нууц үг буруу байна";
    message.warning(msg);
  }
};

const isNotPhoneNumber = (text) => {
  const regex = /^\d{8,10}$/;
  return (
    !text ||
    (!Number.isNaN(text) && !regex.test(text)) ||
    text === "" ||
    text === "-"
  );
};

const isGreaterThanZero = (value) => {
  try {
    const parsedValue = parseInt(value);
    return !isNaN(parsedValue) && parsedValue > 0;
  } catch (err) {
    return false;
  }
};

export const activeStatus = {
  ACTIVE: { code: 1, name: "Идэвхтэй" },
  INACTIVE: { code: 0, name: "Идэвхгүй" },
};

export const activeStatusOptions = [
  { value: activeStatus.ACTIVE.code, label: activeStatus.ACTIVE.name },
  { value: activeStatus.INACTIVE.code, label: activeStatus.INACTIVE.name },
];

const truncateText = (text, length, isThreeDot) => {
  if (!length || length === 0) length = 10;
  if (!text || text.length === 0) return "";

  if (text.length < length) return text;

  if (isThreeDot === false) return text.substring(0, length);

  return text.substring(0, length) + "...";
};

export const numberList = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
  { value: 6, label: "6" },
  { value: 7, label: "7" },
  { value: 8, label: "8" },
  { value: 9, label: "9" },
  { value: 10, label: "10" },
  { value: 11, label: "11" },
  { value: 12, label: "12" },
  { value: 13, label: "13" },
  { value: 14, label: "14" },
  { value: 15, label: "15" },
  { value: 16, label: "16" },
  { value: 17, label: "17" },
  { value: 18, label: "18" },
  { value: 19, label: "19" },
  { value: 20, label: "20" },
  { value: 21, label: "21" },
  { value: 22, label: "22" },
  { value: 23, label: "23" },
  { value: 24, label: "24" },
  { value: 25, label: "25" },
  { value: 26, label: "26" },
  { value: 27, label: "27" },
  { value: 28, label: "28" },
  { value: 29, label: "29" },
  { value: 30, label: "30" },
  { value: 31, label: "31" },
  { value: 32, label: "32" },
  { value: 33, label: "33" },
  { value: 34, label: "34" },
  { value: 35, label: "35" },
  { value: 36, label: "36" },
  { value: 37, label: "37" },
  { value: 38, label: "38" },
  { value: 39, label: "39" },
  { value: 40, label: "40" },
  { value: 41, label: "41" },
  { value: 42, label: "42" },
  { value: 43, label: "43" },
  { value: 44, label: "44" },
  { value: 45, label: "45" },
  { value: 46, label: "46" },
  { value: 47, label: "47" },
  { value: 48, label: "48" },
  { value: 49, label: "49" },
  { value: 50, label: "50" },
  { value: 51, label: "51" },
  { value: 52, label: "52" },
  { value: 53, label: "53" },
  { value: 54, label: "54" },
  { value: 55, label: "55" },
  { value: 56, label: "56" },
  { value: 57, label: "57" },
  { value: 58, label: "58" },
  { value: 59, label: "59" },
  { value: 60, label: "60" },
  { value: 61, label: "61" },
  { value: 62, label: "62" },
  { value: 63, label: "63" },
  { value: 64, label: "64" },
  { value: 65, label: "65" },
  { value: 66, label: "66" },
  { value: 67, label: "67" },
  { value: 68, label: "68" },
  { value: 69, label: "69" },
  { value: 70, label: "70" },
  { value: 71, label: "71" },
  { value: 72, label: "72" },
  { value: 73, label: "73" },
  { value: 74, label: "74" },
  { value: 75, label: "75" },
  { value: 76, label: "76" },
  { value: 77, label: "77" },
  { value: 78, label: "78" },
  { value: 79, label: "79" },
  { value: 80, label: "80" },
  { value: 81, label: "81" },
  { value: 82, label: "82" },
  { value: 83, label: "83" },
  { value: 84, label: "84" },
  { value: 85, label: "85" },
  { value: 86, label: "86" },
  { value: 87, label: "87" },
  { value: 88, label: "88" },
  { value: 89, label: "89" },
  { value: 90, label: "90" },
  { value: 91, label: "91" },
  { value: 92, label: "92" },
  { value: 93, label: "93" },
  { value: 94, label: "94" },
  { value: 95, label: "95" },
  { value: 96, label: "96" },
];

export const paymentSelectOption = [
  {
    value: 1,
    label: "Карт/Интернет банк",
  },
  {
    value: 2,
    label: "Бэлэн мөнгө",
  },
  // {
  //   value: 3,
  //   label: "Дараа өгөх",
  // },
  {
    value: 4,
    label: "Урьдчилж төлсөн",
  },
  {
    value: 555,
    label: "Цуцалсан",
  },
];

const orderStatus = {
  CREATED: { code: 1, name: "Үүсгэсэн", secondName: "Үүсгэсэн", color: "pink" },
  RECALL: {
    code: 2,
    name: "Ахин холбогдох",
    secondName: "Ахин холбогдохоор тэмдэглэх",
    color: "yellow",
  },
  NOT_RESPONDED: {
    code: 3,
    name: "Холбогдож чадаагүй",
    secondName: "Холбогдож чадаагүйгээр тэмдэглэх",
    color: "orange",
  },
  CANCELED: { code: 4, name: "Цуцлагдсан", secondName: "Цуцлах", color: "red" },
  PAYMENT_PENDING: {
    code: 5,
    name: "Төлбөр хүлээгдэж буй",
    secondName: "Орон нутаг",
    color: "geekblue",
  },
  RENEWING_ORDER: {
    code: 21,
    name: "Шинэчилж буй",
    secondName: "Захиалга шинэчлэх",
    color: "gold",
  },
  CONFIRMED: {
    code: 6,
    name: "Баталгаажсан",
    secondName: "Захиалга баталгаажуулах",
    thirdName: "Хүргэлтэнд гараагүй",
    color: "cyan",
  },
  MY_BOOKED_ORDER_LIST: {
    code: 555,
    name: "Миний хүргэхээр сонгосон хүргэлт",
    secondName: "Миний хүргэлт",
    color: "black",
  },
  GIVE_LATER: {
    code: 11,
    name: "Дараа өгөх",
    secondName: "Дараа өгөх",
    color: "black",
  },
  PREPARED: {
    code: 7,
    name: "Бэлтгэгдсэн",
    secondName: "Бэлтгэгдсэнээр тэмдэглэх",
    color: "blue",
  },
  ALLOCATED_TO_DRIVER: {
    code: 8,
    name: "Хүргэлтэнд хуваарьлагдсан (Хүргэлтэнд гарсан)",
    secondName: "Хүргэхээр хуваарилах",
    thirdName: "Хүргэлтэнд гарсан",
    color: "purple",
  },
  SENT: {
    code: 9,
    name: "Тээвэрт өгсөн",
    secondName: "Тээвэрт өгсөнөөр тэмдэглэх",
    color: "lime",
  },
  DELIVERED: {
    code: 10,
    name: "Амжилттай",
    secondName: "Амжилттайгаар тэмдэглэх",
    color: "green",
  },

  DRIVER_CHOSEN: {
    code: 20,
    name: "Хүргэхээр сонгосон (Хүргэлтэнд гараагүй)",
    secondName: "Хүргэхээр сонгох",
    color: "magenta",
  },
  DRIVER_SET: {
    code: 23,
    name: "Хүргэлт хуваарилсан",
    secondName: "Хүргэлт хуваарилсан",
    color: "magenta",
  },
  NO_DELIVER: {
    code: 22,
    name: "Ирж авсан",
    secondName: "Ирж авсан",
    color: "lime",
  },
  DELIVER_DELAYED: {
    code: 24,
    name: "Хүргэлт хойшлуулсан",
    secondName: "Хүргэлт хойшлуулах",
    color: "red",
  },
  GET_PRODUCT_FROM_DRIVER: {
    code: 25,
    name: "Бараа хүлээн авсан",
    secondName: "Бараа хүлээн авсан",
    color: "yellow",
  },
};

const getOrderStatusBadge = (status) => {
  let key = Object.keys(orderStatus).find(
    (o) => orderStatus[o].code === status
  );
  if (!key) return "Тодорхойгүй";

  return <Badge color={orderStatus[key].color} text={orderStatus[key].name} />;
};

export const getOrderStatusBadgeForDriver = (status) => {
  let key = Object.keys(orderStatus).find(
    (o) => orderStatus[o].code === status
  );
  if (!key) return "Тодорхойгүй";

  return (
    <Badge
      color={orderStatus[key].color}
      text={orderStatus[key].thirdName ?? orderStatus[key].name}
    />
  );
};

const getActiveBadge = (status) => {
  if (status === activeStatus.ACTIVE.code)
    return <Badge status="success" text="Идэвхтэй" />;
  if (status === activeStatus.INACTIVE.code)
    return <Badge status="error" text="Идэвхгүй" />;
  return <Badge color="warn" text="Тодорхойгүй" />;
};

const getMenuIcon = (menuCode) => {
  if (!menuCode || menuCode === "") return null;
  if (menuCode.includes("ORDER")) return <OrderedListOutlined />;
  if (menuCode.includes("USER")) return <UserOutlined />;
  if (menuCode.includes("PRODUCT")) return <ProductOutlined />;
  if (menuCode.includes("SALARY")) return <CalculatorOutlined />;
  if (menuCode.includes("CALCULATE")) return <CalculatorOutlined />;
};

const getMenus = (menuList) => {
  let menuItems = [];
  if (isNullOrEmptyArray(menuList)) return menuItems;

  menuList.forEach((m) => {
    let menu = { key: m.path, label: m.name, icon: getMenuIcon(m.code) };
    menuItems.push(menu);
  });
  return menuItems;
};

const currencyFormat = (num) => {
  if (!num || num.length === 0) return "₮0.00";
  return "₮" + num.toFixed(2).replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,");
};

const renderDate = (dateTimeString) => {
  if (!dateTimeString || dateTimeString.length === 0) return "";
  // Parse the dateTimeString using Day.js
  const dateTime = dayjs(dateTimeString);

  // Format the dateTime in the desired format
  return dateTime.format("YYYY-MM-DD HH:mm:ss");
};

export const renderDateNoTime = (dateTimeString) => {
  if (!dateTimeString || dateTimeString.length === 0) return "";
  // Parse the dateTimeString using Moment.js
  const dateTime = moment(dateTimeString);

  // Format the dateTime in the desired format
  return dateTime.format("YYYY-MM-DD");
};

const getSysRoleListForSelect = (list) => {
  if (!list || list.length === 0) return [];

  return list
    .map((r) => ({
      ...r,
      value: r.id,
      label: r.userName, // Сонголтын харагдах утга
    }))
    .sort((a, b) => {
      const nameA = a.label.includes(".")
        ? a.label.split(".")[1].trim()
        : a.label;
      const nameB = b.label.includes(".")
        ? b.label.split(".")[1].trim()
        : b.label;
      return nameA.localeCompare(nameB, "mn");
    });
};

const getOrderStatusForSelect = () => {
  let items = [];
  Object.keys(orderStatus).map((key) => {
    let item = { label: orderStatus[key].name, value: orderStatus[key].code };
    items.push(item);
    return null;
  });
  return items;
};

const roleCode = {
  ADMIN: "ADMIN",
  WAREHOUSE_EMP: "WAREHOUSE_EMP",
  MARKETER: "MARKETER",
  ACCOUNTANT: "ACCOUNTANT",
  ASSISTANT_ACCOUNTANT: "ASSISTANT_ACCOUNTANT",
  DRIVER: "DRIVER",
  OPERATOR: "OPERATOR",
  SENIOR_OPERATOR: "SENIOR_OPERATOR",
  DELIVERY_MANAGER: "DELIVERY_MANAGER",
};

const filterOption = (input, option) =>
  (option?.label ?? "").toLowerCase().includes(input?.toLowerCase());

export const rowClassName = (record, index) => {
  // Assign color for even and odd rows
  return index % 2 === 0 ? "table-row-even" : "table-row-odd";
};

export const salaryConfigType = {
  SALARY: {
    value: "SALARY",
    label: "Цалин тооцоолол",
    permission: ["OPERATOR", "DRIVER"],
  },
  CANCEL: { value: "CANCEL", label: "Захиалга цуцлах", permission: ["DRIVER"] },
  DELAY: {
    value: "DELAY",
    label: "Захиалга хойшлуулах",
    permission: ["DRIVER"],
  },
};

export const getPermissionsByRole = (role) => {
  return Object.values(salaryConfigType).filter((config) =>
    config.permission.includes(role)
  );
};

export {
  filterOption,
  getMenus,
  getActiveBadge,
  getService,
  postService,
  getTokenService,
  truncateText,
  isNullOrEmptyArray,
  getOrderStatusForSelect,
  isNotPhoneNumber,
  getOrderStatusBadge,
  currencyFormat,
  renderDate,
  isGreaterThanZero,
  getSysRoleListForSelect,
  orderStatus,
  roleCode,
};
