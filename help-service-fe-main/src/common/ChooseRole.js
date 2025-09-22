import { useEffect, useState } from "react";
import { Card, Col, Empty, message, Row, Spin } from "antd";
import { getService, isNullOrEmptyArray } from "./utils";
import { sysRoleUrls } from "./serviceUrl";

const gridStyle = {
  width: window.innerWidth > 768 ? "25%" : "50%",
  textAlign: "center",
  cursor: "pointer",
};

export default function ChooseRole() {
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState([]);

  const selectRole = (sysRoleMapping) => {
    if (!sysRoleMapping.sysRole) {
      message.warning("Эрхийн мэдээлэл олдсонгүй.");
      return;
    }
    if (isNullOrEmptyArray(sysRoleMapping.menuList)) {
      message.warning("Тухайн эрх дээр цэс тохируулаагүй байна.");
      return;
    }
    localStorage.setItem(
      "selectedRole",
      JSON.stringify(sysRoleMapping.sysRole)
    );
    localStorage.setItem("selectedRoleCode", sysRoleMapping.sysRole?.code);
    localStorage.setItem(
      "sysRoleMapId",
      JSON.stringify(sysRoleMapping.id).replace(/^"|"$/g, "")
    );
    localStorage.setItem("menuList", JSON.stringify(sysRoleMapping.menuList));
    localStorage.setItem("selectedMenu", sysRoleMapping.menuList[0].path);
    window.location.href = sysRoleMapping.menuList[0].path;
  };

  const getUserRoles = () => {
    setLoading(true);
    getService(sysRoleUrls.getUserRoleList, {
      userId: localStorage.getItem("userId"),
    })
      .then((result) => {
        if (result) setUserRole(result);
      })
      .catch((err) => message.warning(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getUserRoles();
  }, []);

  return (
    <Spin spinning={loading}>
      <Row>
        <Col span={24}>
          <Card title="Хэрэглэгчийн эрх сонгоно уу">
            {isNullOrEmptyArray(userRole) ? (
              <Empty description="Хэрэглэгчийн эрх олдсонгүй" />
            ) : (
              userRole?.map((u) => (
                <Card.Grid
                  key={u.id}
                  style={gridStyle}
                  onClick={() => selectRole(u)}
                >
                  {u.sysRole?.name}
                </Card.Grid>
              ))
            )}
          </Card>
        </Col>
      </Row>
    </Spin>
  );
}
