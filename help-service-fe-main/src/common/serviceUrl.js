export const sysRoleUrls = {
  getSysRoleList: "sysRole/getSysRoleList",
  getUserRoleList: "sysRole/getUserRoleList",
  getUserPageMappingList: "sysRole/getUserPageMappingList",
  getOrderMainSupportItems: "sysRole/getOrderMainSupportItems",
  getRefOfficeList: "sysRole/getRefOfficeList",
  getSysRoleMapListByRoleCode: "sysRole/getSysRoleMapListByRoleCode",
  getChildSysRoleMapList: "sysRole/getChildSysRoleMapList",
  changeSysRoleMapStatus: "sysRole/changeSysRoleMapStatus",
  updateSysRoleMap: "sysRole/updateSysRoleMap",
  saveSysRoleMap: "sysRole/saveSysRoleMap",
};

export const salaryConfigUrls = {
  getSalaryConfigList: "salaryConfig/getSalaryConfigList",
  getSalaryConfigInfo: "salaryConfig/getSalaryConfigInfo",
  deleteSalaryConfig: "salaryConfig/deleteSalaryConfig",
  saveSalaryConfigInfo: "salaryConfig/saveSalaryConfigInfo",
};

export const userUrls = {
  searchUser: "user/searchUser",
  getUserInfo: "user/getUserInfo",
  getUserInfoById: "user/getUserInfoById",
  getOperators: "user/getOperators",
  getActiveUsers: "user/getActiveUsers",
  getUserNotes: "user/getUserNotes",
  saveUserNote: "user/saveUserNote",
  deleteUserNote: "user/deleteUserNote",
  createUser: "user/createUser",
  updateUser: "user/updateUser",
  calcSalary: "user/calcSalary", // Цалинг тооцоолох
  setSalaryGiven: "user/setSalaryGiven", // Цалинг олгогдсон болгох
  getUserRoleMapListByRoleCode: "user/getUserRoleMapListByRoleCode", // Нэвтэрсэн хэрэглэгчийн эрхэнд тохирсон хэрэглэгчдийн авчрах
  getCalculationInfoList: "user/getCalculationInfoList",
};

export const orderUrls = {
  getOrderListForSalary: "order/getOrderListForSalary",
  getOrderList: "order/getOrderList",
  getOrderListForDriver: "/order/getOrderListForDriver",
  calculateOrderPayments: "/order/calculateOrderPayments",
  getCalculateOrderPaymentsInfo: "/order/getCalculateOrderPaymentsInfo",

  getOrderActionList: "order/getOrderActionList",
  getUserOrderInfo: "order/getUserOrderInfo",
  getUserOrderDtl: "order/getUserOrderDtl",

  addProductToOrder: "order/addProductToOrder",
  addDiscountAndOtherAmounts: "order/addDiscountAndOtherAmounts",
  removeProductFromOrder: "order/removeProductFromOrder",
  getOrderProductList: "order/getOrderProductList",

  addUserOrder: "order/addUserOrder",
  markOrderRecall: "order/markOrderRecall",
  markOrderNotResponded: "order/markOrderNotResponded",
  cancelUserOrder: "order/cancelUserOrder",
  delayUserOrder: "order/delayUserOrder",
  confirmUserOrder: "order/confirmUserOrder",
  markOrderListPrepared: "order/markOrderListPrepared", // Жолооч дээрх бүх захиалгыг бэлдэх
  markOrderPrepared: "order/markOrderPrepared", // 1 1ээр нь бэлдэх
  allocateOrderToDriver: "order/allocateOrderToDriver",
  giveLaterOrderToDriver: "order/giveLaterOrderToDriver",
  markOrderSent: "order/markOrderSent",
  markOrderDelivered: "order/markOrderDelivered",
  renewOrder: "order/renewOrder",
  paymentPending: "order/paymentPending",
  noDeliverGotIt: "order/noDeliverGotIt",

  markOrderDriverChosen: "order/markOrderDriverChosen", // Хүргэхээр сонгох
  markOrdersDelivering: "order/markOrdersDelivering", // Захиалгуудыг хүргэлтэнд авч гарах
  setDriverForOrder: "order/setDriverForOrder", // Хүргэлт хуваарьлах
  setOrderSort: "order/setOrderSort", // Хүргэлт хуваарьлах

  getDriverProductList: "order/getDriverProductList", // Жолооч дээр байгаа барааны жагсаалт авчрах
  getProductFromDriver: "order/getProductFromDriver", // Жолоочоос барааг хүлээн авах
};

export const productUrls = {
  getProductList: "product/getProductList",
  saveProduct: "product/saveProduct",

  searchProduct: "product/searchProduct", // Захиалга цэсэнд бараа харуулах
  getProductDtlList: "product/getProductDtlList",
  getProductDtlInfo: "product/getProductDtlInfo",
  getAllActiveWarehouse: "product/getAllActiveWarehouse",
  getProductDtlWarehouseMapping: "product/getProductDtlWarehouseMapping",
  saveProductDtl: "product/saveProductDtl",
  saveProductDtlWarehouseMap: "product/saveProductDtlWarehouseMap",
  changeProductDtlStatus: "product/changeProductDtlStatus",
  deleteProductImg: "product/deleteProductImg",
};

export const pageUrls = {
  getActivePages: "fbPage/getActivePages",
  savePageMapping: "fbPage/savePageMapping",
  getOperatorAssignedPages: "fbPage/getOperatorAssignedPages",
};

export const marketingUrls = {
  setIsBoostedProduct: "/marketing/setIsBoostedProduct",
  getProductMarketingInfo: "/marketing/getProductMarketingInfo",
  getProductDtlBoostInfo: "/marketing/getProductDtlBoostInfo",
  setProductAverageSalesCount: "/marketing/setProductAverageSalesCount",
};
