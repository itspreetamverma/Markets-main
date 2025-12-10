import React from 'react'
import SellerNavbar from './SellerNavbar'
import { Outlet } from 'react-router-dom'
import PublicSellerHome from './PublicSeller'
import SellerHome from './PublicSeller'

export default function SellerLayout() {
  return (
    <div>
      <>
        <SellerNavbar/>
        <main>
            <Outlet/>  
        </main>
        {/* <PublicSellerHome/> */}
        
      </>
    </div>
  )
}
