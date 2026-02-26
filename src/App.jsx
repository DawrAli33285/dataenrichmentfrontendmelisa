import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { BrowserRouter, Routes,Route } from 'react-router-dom'
import Register from './pages/register'
import Login from './pages/login'
import ResetPassword from './pages/resetpassword'
import Upload from './pages/upload'
import Files from './pages/files'
import SuperAdminLogin from './pages/adminlogin'
import SuperAdminRegister from './pages/adminregister'
import SuperAdminReset from './pages/adminreset'
import AdminDashboard from './pages/admindashboard'
import AdminRoute from "./pages/adminProtected";

function App() {

  return (
    <>
      <BrowserRouter>
      <Routes>
<Route path='/' element={<Login/>}/>
<Route path='/register' element={<Register/>}/>
<Route path='/resetpassword' element={<ResetPassword/>}/>
<Route path='/upload' element={<Upload/>}/>

<Route path='/files' element={<Files/>} />
<Route path='/adminlogin' element={<SuperAdminLogin/>}/>
<Route path='/adminregister' element={<SuperAdminRegister/>}/>
<Route path='/adminreset' element={<SuperAdminReset/>}/>
<Route element={<AdminRoute/>}>
<Route path='/admindashboard' element={<AdminDashboard/>}/>
</Route>
      </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
