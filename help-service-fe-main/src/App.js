import {BrowserRouter} from "react-router-dom";
import {ConfigProvider, theme} from "antd";
import {useEffect, useState} from "react";
import mnMn from 'antd/locale/mn_MN';
import {MainContext} from "./common/MainContext";
import LoginPage from "./pages/login/LoginPage";
import MainLayout from "./common/MainLayout";
import './common/styles.css';

function App() {
  const token = localStorage.getItem("token");
  const [userTheme, setUserTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme)
      setUserTheme(storedTheme);
  }, []);

  if (!token)
    return <LoginPage />

  return (
    <ConfigProvider
      locale={mnMn}
      theme={{
        token: userTheme === 'dark' ?
          {colorPrimary: '#66FCF1', borderRadius: 20, textColor: "white"} :
          {colorPrimary: '#1890ff'},
        algorithm: userTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm
      }}
    >
      <BrowserRouter>
        <MainContext.Provider value={{userTheme, setUserTheme}}>
          <MainLayout />
        </MainContext.Provider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;