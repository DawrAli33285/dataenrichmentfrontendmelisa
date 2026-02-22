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
      </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
