import React, {useEffect, useState} from "react";
import {
  Button,
  Col,
  Divider,
  Empty,
  Flex,
  InputNumber,
  List,
  message,
  Popconfirm,
  Row,
  Space,
  Spin,
  Typography
} from "antd";
import {currencyFormat, getService, orderStatus, postService} from "../../common/utils";
import {orderUrls} from "../../common/serviceUrl";
import {CloseOutlined, PlusOutlined} from "@ant-design/icons";
import SelectOrderProduct from "./SelectOrderProduct";
import debounce from 'lodash/debounce';
import OrderDtlComp from "./OrderDtlComp";


export default function OrderDetail({userOrderId, actionOrderStatus}) {
  const [loading, setLoading] = useState(false);
  const [userOrder, setUserOrder] = useState(null);
  const [orderDetailList, setOrderDetailList] = useState(false);

  const [vCount, setVCount] = useState(1);
  const [selectedProductMapping, setSelectedProductMapping] = useState(null);
  const [isDisabled, setIsDisabled] = useState(true);

  const getOrderDetail = () => {
    setLoading(true);
    getService(orderUrls.getUserOrderDtl, {userOrderId})
      .then((result) => {
        if (result) {
          setUserOrder(result.userOrderInfo);
          setOrderDetailList(result.userOrderDtl);
          if ([orderStatus.CREATED.code, orderStatus.RECALL.code, orderStatus.NOT_RESPONDED.code, orderStatus.RENEWING_ORDER.code].includes(result.userOrderInfo?.orderStatus))
            setIsDisabled(false);
        }
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    getOrderDetail();
  }, []);

  const addProductToUserOrderMain = () => {
    if (!selectedProductMapping) {
      message.warning("Бараа сонгоно уу");
      return;
    }
    if (!vCount || vCount <= 0) {
      message.warning("Бараа захиалах тоо оруулна уу");
      return;
    }
    addUserOrderDetail(selectedProductMapping.value, vCount);
  }

  const addUserOrderDetail = (productDtlId, cnt) => {
    if (!cnt || cnt <= 0) {
      message.warning("Бараа захиалах тоо оруулна уу");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", userOrderId);
    formData.append("productDtlId", productDtlId);
    formData.append("count", cnt);
    postService(orderUrls.addProductToOrder, formData)
      .then((result) => {
        if (result) {
          message.success("Амжилттай");
          setSelectedProductMapping(null);
          setVCount(1);
        }
        getOrderDetail();
      })
      .catch(() => setLoading(false));
  }

  const changeProductDtlCount = debounce((productDtlId, cnt) => {
    addUserOrderDetail(productDtlId, cnt);
  }, 1000);

  const addDiscountAndOtherAmounts = (amount, type) => {
    if (type === "DISCOUNT" && amount > userOrder.totalAmount) {
      message.warning("Хямдрал нийт дүнгээс их байж болохгүй");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderId", userOrderId);
    formData.append("amount", amount ?? 0);
    formData.append("type", type);
    formData.append("sysRoleMapId", localStorage.getItem("sysRoleMapId"));
    postService(orderUrls.addDiscountAndOtherAmounts, formData)
      .then((result) => {
        if (result) {
          void message.success("Амжилттай");
          getOrderDetail();
        }
      })
      .catch(() => setLoading(false));
  }

  const addDiscountAndOtherAmountsDebounce = debounce((amount, type) => {
    addDiscountAndOtherAmounts(amount, type);
  }, 1000);

  const removeOrderDtl = (orderDtlId) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("userOrderDtlId", orderDtlId);
    postService(orderUrls.removeProductFromOrder, formData)
      .then((result) => {
        if (result)
          void message.success("Амжилттай");
        getOrderDetail();
      })
      .catch(() => setLoading(false));
  }

  if (!userOrder)
    return <Empty />

  return (
    <Spin spinning={loading}>
      <Row gutter={[16, 0]}>
        {
          ([orderStatus.CREATED.code, orderStatus.RECALL.code, orderStatus.NOT_RESPONDED.code, orderStatus.RENEWING_ORDER.code].includes(userOrder.orderStatus) &&
            [orderStatus.CONFIRMED.code, orderStatus.PAYMENT_PENDING.code, orderStatus.RECALL.code].includes(actionOrderStatus)) &&
          <Col span={24}>
            <Row gutter={[16, 16]} justify="space-between">
              <Col xs={24} sm={24} md={24} lg={16} xl={16} xxl={16}>
                <SelectOrderProduct value={selectedProductMapping}
                                    setSelectedValue={(value) => setSelectedProductMapping(value)} />
              </Col>
              <Col>
                <Space>
                  <InputNumber placeholder="Тоо" value={vCount} onChange={(e) => setVCount(e)} />
                  <Button
                    type="primary"
                    ghost
                    icon={<PlusOutlined />}
                    onClick={addProductToUserOrderMain}
                  >
                    Нэмэх
                  </Button>
                </Space>
              </Col>
              <Col span={24}>
                <Divider style={{marginTop: "10px", marginBottom: "10px"}} />
              </Col>
            </Row>
          </Col>
        }
        <Col span={24}>
          <List
            className="demo-loadmore-list"
            itemLayout="horizontal"
            dataSource={orderDetailList}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Flex gap={8} wrap="nowrap">
                    <b style={{color: "black"}}>
                      Нийт үнэ:
                    </b>
                    <div style={{color: "black", fontSize: "15px"}}>{currencyFormat(item.amount)}</div>
                    <InputNumber value={item.count} style={{width: "100px"}} size="small" disabled={isDisabled}
                                 onChange={(e) => changeProductDtlCount(item.productDtlId, e)} />
                  </Flex>,
                  <Popconfirm title="Тухайн барааг хасахдаа итгэлтэй байна уу?"
                              onConfirm={() => removeOrderDtl(item.id)} disabled={isDisabled}>
                    <Button type="primary" ghost danger icon={<CloseOutlined />} size="small" disabled={isDisabled} />
                  </Popconfirm>
                ]}
              >
                <OrderDtlComp productDetail={item.productDetail} amount={item.amount} count={item.count}
                              orderDtlPrice={item.productDtlAmount} />
              </List.Item>
            )}
          />
        </Col>
        <Col span={12}>
          <Row justify="space-between" style={{marginBottom: "5px"}}>
            <Col>
              <b>Хямдруулах дүн: </b>
            </Col>
            <Col>
              <InputNumber
                style={{width: "250px"}}
                defaultValue={userOrder.discountValue}
                addonBefore="₮"
                onChange={(e) => addDiscountAndOtherAmountsDebounce(e, "DISCOUNT")}
                addonAfter={userOrder.discountPercent > 0 ? userOrder.discountPercent + " %" : "0 %"}
                readOnly={isDisabled}
              />
            </Col>
          </Row>
          <Row justify="space-between" style={{marginBottom: "5px"}}>
            <Col>
              <b>Холын нэмэгдэл: </b>
            </Col>
            <Col>
              <InputNumber
                style={{width: "250px"}}
                defaultValue={userOrder.deliverAmount}
                addonBefore="₮"
                min={0}
                onChange={(e) => addDiscountAndOtherAmountsDebounce(e, "DELIVER")}
                readOnly={isDisabled}
              />
            </Col>
          </Row>
          <Row justify="space-between">
            <Col>
              <b>Бусад төлбөр: </b>
            </Col>
            <Col>
              <InputNumber
                style={{width: "250px"}}
                defaultValue={userOrder.otherAmount}
                addonBefore="₮"
                onChange={(e) => addDiscountAndOtherAmountsDebounce(e, "OTHER")}
                min={0}
                readOnly={isDisabled}
              />
            </Col>
          </Row>
        </Col>
        <Col span={12}>
          <Row justify="space-between">
            <Col>
              <Typography.Title level={3}>Нийт үнийн дүн: </Typography.Title>
            </Col>
            <Col>
              <Typography.Title level={3}>{currencyFormat(userOrder?.totalAmount)}</Typography.Title>
            </Col>
          </Row>
        </Col>
      </Row>
    </Spin>
  )
}